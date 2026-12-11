import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  GraduationCap,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SellerOnboarding } from "@/components/gigdex/SellerOnboarding";
import {
  isOauStudentEmail,
  setAccount,
  type SellerProfile,
  type StudentRole,
} from "@/lib/auth-slice";
import { media } from "@/lib/gigdex-data";
import { readStoredAccount, useAppDispatch, useAppSelector } from "@/lib/store";

type AuthPageProps = { mode: "register" | "login" };

const roleOptions: { value: StudentRole; label: string; detail: string }[] = [
  { value: "buyer", label: "Buyer", detail: "Find useful things and trusted services." },
  { value: "seller", label: "Seller", detail: "Showcase your skills, services, or finds." },
];

export function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === "register";
  const dispatch = useAppDispatch();
  const activeAccount = useAppSelector((state) => state.auth.account);
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState<StudentRole>("buyer");
  const [sellerSetupStep, setSellerSetupStep] = useState(false);
  const [feedback, setFeedback] = useState("");

  const completeRegistration = (sellerProfile?: SellerProfile) => {
    const normalizedEmail = email.trim().toLowerCase();
    const emailPrefix = normalizedEmail.split("@")[0] ?? "student";
    const account = {
      id: `${emailPrefix.replace(/[^a-z0-9-]/g, "-")}-${Date.now().toString(36)}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      department: department.trim(),
      role,
      ...(sellerProfile ? { sellerProfile } : {}),
    };
    dispatch(setAccount(account));
    void navigate({ to: "/profile/$id", params: { id: account.id } });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!isOauStudentEmail(normalizedEmail)) {
      setFeedback("Use your OAU-issued student email ending in oauife.edu.ng.");
      return;
    }

    if (isRegister) {
      if (fullName.trim().length < 2 || !department.trim()) {
        setFeedback("Add your name and department to create your profile.");
        return;
      }

      if (role === "seller") {
        setSellerSetupStep(true);
        return;
      }

      completeRegistration();
      return;
    }

    const savedAccount = activeAccount ?? readStoredAccount();
    if (!savedAccount || savedAccount.email.toLowerCase() !== normalizedEmail) {
      setFeedback(
        "No profile for this email is saved in this browser yet. Create your profile first.",
      );
      return;
    }

    dispatch(setAccount(savedAccount));
    void navigate({ to: "/profile/$id", params: { id: savedAccount.id } });
  };

  return (
    <main className="auth-screen">
      <section className="auth-story" aria-label="GigDex community">
        <img
          src={media.campus}
          alt="Students collaborating on campus"
          className="auth-story__image"
        />
        <div className="auth-story__veil" />
        <div className="auth-story__top">
          <Link to="/" className="auth-brand" aria-label="GigDex home">
            <span className="auth-brand__mark">
              <Sparkles size={17} aria-hidden="true" />
            </span>
            <span>GigDex</span>
          </Link>
          <span className="auth-campus-tag">
            <GraduationCap size={15} aria-hidden="true" /> Great Ife, together
          </span>
        </div>
        <div className="auth-story__copy">
          <span className="auth-kicker">
            <span /> MADE FOR OAU STUDENTS
          </span>
          <h1>
            {isRegister
              ? "Good things happen when campus connects."
              : "Your Great Ife community is right here."}
          </h1>
          <p>
            Discover student talent, find what you need, and make your next move with people who
            understand campus life.
          </p>
          <div className="auth-story__proof">
            <span>
              <ShoppingBag size={16} aria-hidden="true" /> Buy what you need
            </span>
            <span>
              <BriefcaseBusiness size={16} aria-hidden="true" /> Grow what you do
            </span>
            <span>
              <BadgeCheck size={16} aria-hidden="true" /> Build your reputation
            </span>
          </div>
        </div>
        <div className="auth-story__foot">A student marketplace for the Great Ife community</div>
      </section>

      <section className="auth-main">
        <div className="auth-main__top">
          <Link to="/" className="auth-mobile-brand">
            <span className="auth-brand__mark">
              <Sparkles size={16} aria-hidden="true" />
            </span>{" "}
            GigDex
          </Link>
          <p>
            {isRegister ? "Already part of GigDex?" : "New to GigDex?"}{" "}
            <Link to={isRegister ? "/login" : "/register"} className="auth-text-link">
              {isRegister ? "Log in" : "Create an account"}
            </Link>
          </p>
        </div>

        <div className="auth-form-wrap">
          <span className="auth-form-eyebrow">
            {isRegister ? "YOUR CAMPUS, YOUR CALL" : "WELCOME BACK"}
          </span>
          <h2>
            {sellerSetupStep
              ? "Build your seller presence"
              : isRegister
                ? "Create your student profile"
                : "Log in to GigDex"}
          </h2>
          <p className="auth-form-intro">
            {sellerSetupStep
              ? "Choose your lane and set up the details students will see first."
              : isRegister
                ? "Start as a buyer or seller. You can change your role whenever you need."
                : "Continue to the student profile saved on this device."}
          </p>

          {sellerSetupStep ? (
            <SellerOnboarding
              onBack={() => setSellerSetupStep(false)}
              onComplete={(sellerProfile) => completeRegistration(sellerProfile)}
            />
          ) : (
            <>
              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {isRegister && (
                  <>
                    <label className="auth-field">
                      <span>Full name</span>
                      <input
                        autoComplete="name"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        placeholder="e.g. Ada Oluwaseun"
                        required
                      />
                    </label>
                    <label className="auth-field">
                      <span>Department</span>
                      <input
                        autoComplete="organization-title"
                        value={department}
                        onChange={(event) => setDepartment(event.target.value)}
                        placeholder="e.g. Fine Arts"
                        required
                      />
                    </label>
                  </>
                )}

                <label className="auth-field">
                  <span>OAU student email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@oauife.edu.ng"
                    aria-describedby="email-hint"
                    required
                  />
                  <small id="email-hint">Use an OAU-issued address ending in oauife.edu.ng.</small>
                </label>

                {isRegister && (
                  <fieldset className="role-fieldset">
                    <legend>How will you use GigDex?</legend>
                    <div className="role-options">
                      {roleOptions.map((option) => {
                        const selected = role === option.value;
                        const RoleIcon = option.value === "buyer" ? ShoppingBag : Store;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            className={`role-option${selected ? " is-selected" : ""}`}
                            aria-pressed={selected}
                            onClick={() => setRole(option.value)}
                          >
                            <span className="role-option__icon">
                              <RoleIcon size={18} aria-hidden="true" />
                            </span>
                            <span className="role-option__copy">
                              <strong>{option.label}</strong>
                              <small>{option.detail}</small>
                            </span>
                            <span className="role-option__indicator" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                {feedback && (
                  <p className="auth-feedback" role="alert">
                    {feedback}
                  </p>
                )}

                <Button className="auth-submit" type="submit" size="lg">
                  {isRegister
                    ? role === "seller"
                      ? "Continue to seller setup"
                      : "Create student profile"
                    : "Continue to my profile"}
                  <ArrowRight size={17} aria-hidden="true" />
                </Button>
              </form>

              <div className="auth-notice">
                <BadgeCheck size={17} aria-hidden="true" />
                <p>
                  {isRegister
                    ? "This preview checks your email domain only. Student identity verification is not connected."
                    : "This is a local preview. Live authentication and email verification are not connected."}
                </p>
              </div>
            </>
          )}
          <Link to="/" className="auth-back-link">
            Back to exploring GigDex
          </Link>
        </div>
        <p className="auth-copyright">© GigDex · Built for Great Ife students</p>
      </section>
    </main>
  );
}
