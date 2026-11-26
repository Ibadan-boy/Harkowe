import { useState } from "react";
import FormInput from "./UI/FormInput";
import { EyeClosed, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SignUp() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const newErrors = {};
    if (!displayName.trim()) newErrors.displayName = "Enter a display name";
    if (!email.includes("@")) newErrors.email = "Enter a valid email";
    if (password.length < 8) {
      newErrors.password = "Must be at least 8 characters";
    }
    if (confirmPassword !== password) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(newErrors);

    // stop here if the form is invalid
    if (Object.keys(newErrors).length > 0) return;

    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:3000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            user: {
                display_name: displayName,
                email_address: email,
                password: password,
            }
         }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setServerError(result.message || "Sign up failed. Please try again.");
        return;
      }

      //console.log("Account created:", result);
      // next: redirect to login or sign the user in
      navigate('/allwritings')

    } catch (error) {
      console.error("Request failed", error);
      setServerError("Could not reach the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const passwordIcon = showPassword ? (
    <EyeClosed className="text-white" size={18} />
  ) : (
    <Eye className="text-white" size={18} />
  );
  const confirmPasswordIcon = showConfirmPassword ? (
    <EyeClosed className="text-white" size={18} />
  ) : (
    <Eye className="text-white" size={18} />
  );

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="flex max-w-md flex-col justify-center gap-4 p-6"
      >
        <p className="mb-4 text-xl font-bold">
          Create an account to start writing
        </p>

        <FormInput
          label="Display Name"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          error={errors.displayName}
        />

        <FormInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <FormInput
          label="Password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          icon={passwordIcon}
          onIconClick={() => setShowPassword((prev) => !prev)}
          iconLabel={showPassword ? "Hide password" : "Show password"}
        />

        <FormInput
          label="Confirm Password"
          type={showConfirmPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          icon={confirmPasswordIcon}
          onIconClick={() => setShowConfirmPassword((prev) => !prev)}
          iconLabel={
            showConfirmPassword
              ? "Hide confirm password"
              : "Show confirm password"
          }
        />

        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Creating account..." : "Sign up"}
        </button>
      </form>
    </div>
  );
}