import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { useAppDispatch } from "@/lib/store";
import { login, mapApiUser, register as registerAccount } from "@/data/apiCalls/auth";
import { setToken } from "@/data/axiosInstance";
import { showApiError } from "@/data/apiCalls/errors";
import { toast } from "sonner";
import { getMyProfile } from "@/data/apiCalls/profile";

type AuthPageProps = { mode: "register" | "login" };

const roleOptions: { value: StudentRole; label: string; detail: string }[] = [
  { value: "buyer", label: "Buyer", detail: "Find useful things and trusted services." },
  { value: "seller", label: "Seller", detail: "Showcase your skills, services, or finds." },
];

export function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === "register";
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<StudentRole>("buyer");
  const [sellerSetupStep, setSellerSetupStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const completeRegistration = async (sellerProfile?: SellerProfile) => {
    setSubmitting(true);
    try {
      await registerAccount({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
        password,
        role,
        ...(sellerProfile ? { sellerProfile } : {}),
      });

      toast.success("Account created. Log in to continue.");
      navigate("/login");
    } catch (error) {
      const message = showApiError(error, "Could not create your account.");
      setFeedback(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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

      if (password.length < 8) {
        setFeedback("Use a password with at least 8 characters.");
        return;
      }

      if (role === "seller") {
        setSellerSetupStep(true);
        return;
      }

      await completeRegistration();
      return;
    }

    if (password.length < 1) {
      setFeedback("Enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await login({ email: normalizedEmail, password });
      setToken(response.data.token);
      const profileResponse = await getMyProfile();
      const account = mapApiUser(profileResponse.data.user);
      dispatch(setAccount(account));
      toast.success("Welcome back.");

      navigate(`/profile/${account.id}`);
    } catch (error) {
      const message = showApiError(error, "Could not log you in.");
      setFeedback(message);
    } finally {
      setSubmitting(false);
    }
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

                <label className="auth-field">
                  <span>Password</span>
                  <input
                    type="password"
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={isRegister ? "At least 8 characters" : "Your password"}
                    minLength={isRegister ? 8 : undefined}
                    required
                  />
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

                <Button className="auth-submit" type="submit" size="lg" loading={submitting}>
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
                    ? "Account details are secured by the GigDex API. Use an OAU-issued student email."
                    : "Sign in with your GigDex account."}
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
