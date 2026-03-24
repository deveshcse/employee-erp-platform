import mongoose from "mongoose";
import { Attendance } from "../models/attendance.model.js";
import { Employee } from "@/modules/employee/models/employee.model.js";
import { logger } from "@/config/logger.js";
import { ATTENDANCE_STATUS } from "@/constants/index.js";
import { NotFoundError, ConflictError } from "@/utils/errors.util.js";
import {
  type MarkAttendanceInput,
  type AttendanceQuery,
} from "../schemas/attendance.schema.js";
import { type PaginationQuery } from "@/types/index.js";
import { getPaginationSkip, buildMongooseQuery } from "@/utils/query.util.js";

// ---------------------------------------------------------------------------
// markAttendance — create or overwrite a single attendance record
// ---------------------------------------------------------------------------
export async function markAttendance(
  companyId: string,
  input: MarkAttendanceInput,
  markedByUserId: string
) {
  // Verify the employee belongs to this company.
  const employee = await Employee.findOne({
    _id: new mongoose.Types.ObjectId(input.employeeId),
    companyId: new mongoose.Types.ObjectId(companyId),
  });
  if (!employee) throw new NotFoundError("Employee");

  // Normalise date to midnight UTC to avoid timezone-related duplicates.
  const date = new Date(input.date);
  date.setUTCHours(0, 0, 0, 0);

  // Upsert: update if record exists for this employee+date, otherwise create.
  const attendance = await Attendance.findOneAndUpdate(
    {
      companyId: new mongoose.Types.ObjectId(companyId),
      employeeId: new mongoose.Types.ObjectId(input.employeeId),
      date,
    },
    {
      $set: {
        checkInTime: input.checkInTime ?? null,
        checkOutTime: input.checkOutTime ?? null,
        status: input.status,
        notes: input.notes ?? null,
        markedBy: new mongoose.Types.ObjectId(markedByUserId),
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  logger.info(
    { attendanceId: attendance._id.toString(), employeeId: input.employeeId, date },
    "[Attendance] Attendance marked"
  );

  return attendance;
}

// ---------------------------------------------------------------------------
// listAttendance — paginated attendance history with filters
// ---------------------------------------------------------------------------
export async function listAttendance(
  companyId: string,
  query: PaginationQuery
) {
  const { filter, sort, select, populate } = buildMongooseQuery(query);
  filter.companyId = new mongoose.Types.ObjectId(companyId);

  // Handle specific Attendance filters
  if (filter.employeeId) {
    filter.employeeId = new mongoose.Types.ObjectId(filter.employeeId);
  }

  if (filter.month || filter.year) {
    const month = parseInt(filter.month, 10);
    const year = parseInt(filter.year, 10);

    if (!isNaN(year)) {
      if (!isNaN(month)) {
        const startDate = new Date(Date.UTC(year, month - 1, 1));
        const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59));
        filter.date = { $gte: startDate, $lte: endDate };
      } else {
        const startDate = new Date(Date.UTC(year, 0, 1));
        const endDate = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
        filter.date = { $gte: startDate, $lte: endDate };
      }
    }
    delete filter.month;
    delete filter.year;
  }
  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .select(select || "")
      .populate(populate || "employeeId")
      .sort(sort)
      .skip(getPaginationSkip(query.page, query.limit))
      .limit(query.limit),
    Attendance.countDocuments(filter),
  ]);

  return { records, total };
}

// ---------------------------------------------------------------------------
// getMonthlyReport
//
// Returns an aggregated monthly attendance summary per employee.
// Used for generating payslips and the attendance calendar.
// ---------------------------------------------------------------------------
export async function getMonthlyReport(
  companyId: string,
  month: number,
  year: number
) {
  const startDate = new Date(Date.UTC(year, month - 1, 1));
  const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59));

  const report = await Attendance.aggregate([
    {
      $match: {
        companyId: new mongoose.Types.ObjectId(companyId),
        date: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: "$employeeId",
        presentDays: {
          $sum: { $cond: [{ $eq: ["$status", ATTENDANCE_STATUS.PRESENT] }, 1, 0] },
        },
        absentDays: {
          $sum: { $cond: [{ $eq: ["$status", ATTENDANCE_STATUS.ABSENT] }, 1, 0] },
        },
        leaveDays: {
          $sum: { $cond: [{ $eq: ["$status", ATTENDANCE_STATUS.LEAVE] }, 1, 0] },
        },
        halfDays: {
          $sum: { $cond: [{ $eq: ["$status", ATTENDANCE_STATUS.HALF_DAY] }, 1, 0] },
        },
        totalRecords: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "employees",
        localField: "_id",
        foreignField: "_id",
        as: "employee",
      },
    },
    { $unwind: "$employee" },
    {
      $project: {
        _id: 0,
        employeeId: "$_id",
        employeeCode: "$employee.employeeId",
        employeeName: "$employee.fullName",
        department: "$employee.department",
        presentDays: 1,
        absentDays: 1,
        leaveDays: 1,
        halfDays: 1,
        totalRecords: 1,
      },
    },
    { $sort: { employeeName: 1 } },
  ]);

  return {
    month,
    year,
    report,
  };
}
