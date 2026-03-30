import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  Building2, 
  UserPlus, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Copy, 
  CheckCircle2,
  Loader2,
  Plus
} from "lucide-react";
import { toast } from "sonner";

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Field, 
  FieldGroup, 
  FieldLabel, 
  FieldError,
  FieldDescription,
  FieldSet,
} from "@/components/ui/field";
import { useCreateCompanyMutation } from "../hooks/use-company-mutations";
import type { CreateCompanyResponse } from "../types";

const companySchema = z.object({
  company: z.object({
    name: z.string().min(2, "Company name must be at least 2 characters"),
    email: z.string().email("Invalid company email"),
    address: z.string().min(5, "Address must be at least 5 characters"),
    contactNumber: z.string().min(10, "Contact number must be at least 10 characters"),
    gstNumber: z.string().optional(),
  }),
  admin: z.object({
    name: z.string().min(2, "Admin name must be at least 2 characters"),
    email: z.string().email("Invalid admin email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
  }),
});

type FormValues = z.infer<typeof companySchema>;

export function AddCompanyDialog() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [credentials, setCredentials] = useState<CreateCompanyResponse["admin"] | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(companySchema),
    mode: "onChange",
  });

  const { mutateAsync: createCompany, isPending } = useCreateCompanyMutation();

  const handleNext = async () => {
    const fieldsToValidate = step === 1 
      ? ["company.name", "company.email", "company.address", "company.contactNumber"] 
      : [];
    
    const isValid = await trigger(fieldsToValidate as any);
    if (isValid) setStep(2);
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const response = await createCompany(data);
      if (response.success) {
        setCredentials(response.data.admin);
        setStep(3);
      }
    } catch (error: any) {
      toast.error("Failed to create company", {
        description: error.response?.data?.error?.message || "Something went wrong"
      });
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleClose = () => {
    setOpen(false);
    // Reset state after dialog closes (animation finished)
    setTimeout(() => {
      setStep(1);
      setCredentials(null);
      reset();
    }, 300);
  };

  const handleAddAnother = () => {
    setStep(1);
    setCredentials(null);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Company
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        {step < 3 && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {step === 1 ? <Building2 className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
                {step === 1 ? "Step 1: Company Details" : "Step 2: Company Admin Details"}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="py-4">
              <FieldGroup>
                {step === 1 ? (
                  <FieldSet>
                    <FieldGroup>
                      <Field>
                        <FieldLabel>Company Name</FieldLabel>
                        <Input 
                          placeholder="Acme Corp" 
                          {...register("company.name")} 
                          disabled={isPending}
                        />
                        <FieldError errors={[errors.company?.name]} />
                      </Field>
                      <Field>
                        <FieldLabel>Company Email</FieldLabel>
                        <Input 
                          type="email" 
                          placeholder="contact@acme.com" 
                          {...register("company.email")} 
                          disabled={isPending}
                        />
                        <FieldError errors={[errors.company?.email]} />
                      </Field>
                      <Field>
                        <FieldLabel>Address</FieldLabel>
                        <Input 
                          placeholder="123 business st, suite 100" 
                          {...register("company.address")} 
                          disabled={isPending}
                        />
                        <FieldError errors={[errors.company?.address]} />
                      </Field>
                      <div className="grid grid-cols-2 gap-4">
                        <Field>
                          <FieldLabel>Contact Number</FieldLabel>
                          <Input 
                            placeholder="+1 234 567 890" 
                            {...register("company.contactNumber")} 
                            disabled={isPending}
                          />
                          <FieldError errors={[errors.company?.contactNumber]} />
                        </Field>
                        <Field>
                          <FieldLabel>GST Number (Optional)</FieldLabel>
                          <Input 
                            placeholder="GSTIN12345" 
                            {...register("company.gstNumber")} 
                            disabled={isPending}
                          />
                          <FieldError errors={[errors.company?.gstNumber]} />
                        </Field>
                      </div>
                    </FieldGroup>
                  </FieldSet>
                ) : (
                  <FieldSet>
                    <FieldGroup>
                      <Field>
                        <FieldLabel>Admin Full Name</FieldLabel>
                        <Input 
                          placeholder="John Doe" 
                          {...register("admin.name")} 
                          disabled={isPending}
                        />
                        <FieldError errors={[errors.admin?.name]} />
                      </Field>
                      <Field>
                        <FieldLabel>Admin Email</FieldLabel>
                        <Input 
                          type="email" 
                          placeholder="admin@acme.com" 
                          {...register("admin.email")} 
                          disabled={isPending}
                        />
                        <FieldError errors={[errors.admin?.email]} />
                        <FieldDescription>This will be used for login.</FieldDescription>
                      </Field>
                      <Field>
                        <FieldLabel>Password</FieldLabel>
                        <Input 
                          type="password" 
                          placeholder="••••••••" 
                          {...register("admin.password")} 
                          disabled={isPending}
                        />
                        <FieldError errors={[errors.admin?.password]} />
                        <FieldDescription>Minimum 8 characters.</FieldDescription>
                      </Field>
                    </FieldGroup>
                  </FieldSet>
                )}
              </FieldGroup>
            </form>

            <DialogFooter className="flex justify-between sm:justify-between items-center w-full">
              <div className="flex gap-2">
                {step === 2 && (
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => setStep(1)}
                    disabled={isPending}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                {step === 1 ? (
                  <Button type="button" onClick={handleNext}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button 
                    type="button" 
                    onClick={handleSubmit(onSubmit)} 
                    disabled={isPending}
                  >
                    {isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="mr-2 h-4 w-4" />
                    )}
                    Create Company
                  </Button>
                )}
              </div>
            </DialogFooter>
          </>
        )}

        {step === 3 && credentials && (
          <div className="flex flex-col items-center gap-6 py-6 text-center">
            <div className="rounded-full bg-primary/10 p-3">
              <CheckCircle2 className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">Company Created Successfully!</h2>
              <p className="text-muted-foreground text-sm">
                The company and its admin account have been created. Please share these credentials with the admin safely.
              </p>
            </div>

            <div className="w-full space-y-4 rounded-lg border bg-muted/50 p-4 font-mono text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Email:</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{credentials.email}</span>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-8 w-8"
                    onClick={() => copyToClipboard(credentials.email, "Email")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Password:</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{credentials.password}</span>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-8 w-8"
                    onClick={() => copyToClipboard(credentials.password, "Password")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex w-full items-center justify-between gap-4">
              <Button variant="outline" className="flex-1" onClick={handleClose}>
                Close
              </Button>
              <Button className="flex-1 gap-2" onClick={handleAddAnother}>
                <Plus className="h-4 w-4" />
                Add New Company
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
