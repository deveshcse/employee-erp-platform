import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Building2, 
  UserPlus, 
  Check, 
  Copy, 
  CheckCircle2,
  Loader2,
  Plus,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  X
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/components/ui/tooltip";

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
  FieldLabel, 
  FieldError,
  FieldDescription,
} from "@/components/ui/field";
import { useCreateCompanyMutation } from "../hooks/use-company-mutations";
import type { CreateCompanyResponse, CreateCompanyInput } from "../types";
import { companySchema } from "../schemas/company.schema";

type FormValues = CreateCompanyInput;

export function AddCompanyDialog() {
  const [open, setOpen] = useState(false);
  const [flow, setFlow] = useState({
    step: 1,
    showPassword: false,
    credentials: null as CreateCompanyResponse["admin"] | null,
  });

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
    const fieldsToValidate = flow.step === 1 
      ? ["company.name", "company.email", "company.address", "company.contactNumber"] 
      : [];
    
    const isValid = await trigger(fieldsToValidate as any);
    if (isValid) setFlow(prev => ({ ...prev, step: 2 }));
  };

  const handleBack = () => {
    setFlow(prev => ({ ...prev, step: 1 }));
  };

  const handleResetFlow = () => {
    setFlow({
      step: 1,
      showPassword: false,
      credentials: null
    });
    reset();
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const response = await createCompany(data);
      if (response.success) {
        // Fallback to form data's password if for some reason server doesn't return it
        const finalCredentials = {
          ...response.data.admin,
          password: response.data.admin.password || data.admin.password
        };
        setFlow({
          step: 3,
          showPassword: false, // Reset password visibility for success screen
          credentials: finalCredentials
        });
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
    setTimeout(handleResetFlow, 300);
  };

  const handleAddAnother = () => {
    handleResetFlow();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Company
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[650px] max-w-[95vw] overflow-hidden p-0 [&>button:last-child]:hidden">
        <TooltipProvider delayDuration={400}>
          <div className="flex flex-col h-full max-h-[90vh]">
          {/* Stepper Header */}
          {flow.step < 3 && (
            <div className="bg-muted/30 border-b px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                    flow.step >= 1 ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground border"
                  }`}>
                    1
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold transition-colors ${flow.step >= 1 ? "text-primary" : "text-muted-foreground"}`}>
                      Company
                    </span>
                  </div>
                </div>
                
                <div className={`h-[2px] flex-1 mx-4 transition-all duration-500 ${flow.step > 1 ? "bg-primary" : "bg-muted"}`} />
                
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                    flow.step >= 2 ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground border"
                  }`}>
                    2
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold transition-colors ${flow.step >= 2 ? "text-primary" : "text-muted-foreground"}`}>
                      Admin
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="px-6 py-4 overflow-y-auto min-h-[420px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {flow.step < 3 && (
                <motion.div
                  key={flow.step}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6 w-full"
                >
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl tracking-tight">
                      {flow.step === 1 ? <Building2 className="h-5 w-5 text-primary" /> : <UserPlus className="h-5 w-5 text-primary" />}
                      {flow.step === 1 ? "Organization Setup" : "Administrator Account"}
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {flow.step === 1 
                        ? "Enter your company details to initialize the partnership profile."
                        : "Set up the initial admin account who will manage this company."}
                    </p>
                  </DialogHeader>

                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                    {flow.step === 1 ? (
                      <div className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2">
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
                        </div>
                        
                        <Field>
                          <FieldLabel>Official Address</FieldLabel>
                          <Input 
                            placeholder="123 business st, suite 100" 
                            {...register("company.address")} 
                            disabled={isPending}
                          />
                          <FieldError errors={[errors.company?.address]} />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2">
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
                      </div>
                    ) : (
                      <div className="space-y-6">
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
                          <FieldLabel>Secret Password</FieldLabel>
                          <div className="relative">
                            <Input 
                              type={flow.showPassword ? "text" : "password"} 
                              placeholder="••••••••" 
                              {...register("admin.password")} 
                              disabled={isPending}
                              className="pr-10"
                            />
                            <button
                              type="button"
                              onClick={() => setFlow(prev => ({ ...prev, showPassword: !prev.showPassword }))}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                              {flow.showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                          <FieldError errors={[errors.admin?.password]} />
                          <FieldDescription>At least 8 chars with Uppercase, Lowercase, and Number.</FieldDescription>
                        </Field>
                      </div>
                    )}
                  </form>
                </motion.div>
              )}

              {flow.step === 3 && flow.credentials && (
                <motion.div 
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center gap-6 py-6 text-center"
                >
                  <div className="rounded-full bg-primary/10 p-4 animate-in zoom-in duration-500">
                    <CheckCircle2 className="h-12 w-12 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold tracking-tight">Organization Initialized</h2>
                    <p className="text-muted-foreground text-sm max-w-[320px] mx-auto">
                      All systems ready. Please securely share these administrator credentials with the team.
                    </p>
                  </div>

                  <div className="w-full space-y-3 rounded-xl border bg-muted/20 p-6 font-mono text-sm relative overflow-hidden backdrop-blur-sm">
                    <div className="absolute top-0 right-0 p-2 bg-primary/5 text-[10px] uppercase font-bold tracking-widest text-primary/40 leading-none">
                      Admin Credentials
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 border-b border-muted">
                      <span className="text-muted-foreground shrink-0 text-left">Login Email</span>
                      <div className="flex items-center gap-2 justify-between sm:justify-end">
                        <span className="font-semibold truncate max-w-[200px]">{flow.credentials.email}</span>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:bg-muted"
                          onClick={() => copyToClipboard(flow.credentials!.email, "Email")}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2">
                      <span className="text-muted-foreground shrink-0 text-left">Secret Password</span>
                      <div className="flex items-center gap-2 justify-between sm:justify-end">
                        <span className="font-semibold tracking-wider">
                          {flow.showPassword ? flow.credentials.password : "••••••••••••"}
                        </span>
                        <div className="flex items-center gap-1">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 hover:bg-muted"
                            onClick={() => setFlow(prev => ({ ...prev, showPassword: !prev.showPassword }))}
                          >
                            {flow.showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 hover:bg-muted"
                            onClick={() => copyToClipboard(flow.credentials!.password, "Password")}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row w-full items-center justify-between gap-3 pt-6">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="w-full sm:flex-1" 
                          onClick={handleClose}
                        >
                          Done and Close
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Finalize and close the panel</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          size="sm"
                          className="w-full sm:flex-1 gap-2" 
                          onClick={handleAddAnother}
                        >
                          <Plus className="h-4 w-4" />
                          Add Another
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Add another company immediately</TooltipContent>
                    </Tooltip>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {flow.step < 3 && (
            <DialogFooter className="border-t bg-muted/20 px-6 py-4 my-auto ">
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/5 mx-2"
                        onClick={handleClose}
                        disabled={isPending}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Close
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Discard changes and exit</TooltipContent>
                  </Tooltip>

                  {flow.step === 2 && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => setFlow(prev => ({ ...prev, step: 1 }))}
                          disabled={isPending}
                        >
                          <ChevronLeft className="mr-2 h-4 w-4" />
                          Back
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">Return to company details</TooltipContent>
                    </Tooltip>
                  )}
                </div>

                <div className="flex gap-3">
                  {flow.step === 1 ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button type="button" size="sm" onClick={handleNext} className="min-w-[100px] mx-4">
                          Next
                          <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">Continue to admin account setup</TooltipContent>
                    </Tooltip>
                  ) : (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          type="button" 
                          size="sm"
                          onClick={handleSubmit(onSubmit)} 
                          disabled={isPending}
                          className="min-w-[140px]"
                        >
                          {isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="mr-2 h-4 w-4" />
                          )}
                          Finalize Setup
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">Submit and create company</TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </div>
            </DialogFooter>
          )}
        </div>
      </TooltipProvider>
    </DialogContent>
    </Dialog>
  );
}
