import { useState } from "react";
import FormInput from "./UI/FormInput";
import { useNavigate } from "react-router-dom";
import { EyeClosed, Eye } from "lucide-react";
import { getCsrfToken } from "../services/csrfToken";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const newErrors = {};
    if (!email.includes("@")) newErrors.email = "Enter a valid email";
    if (password.length < 8) {
      newErrors.password = "Must be at least 8 characters";
    }
    setErrors(newErrors);

    // stop here if the form is invalid
    if (Object.keys(newErrors).length > 0) return;

    setIsLoading(true);
    const csrfToken = await getCsrfToken();
    if (csrfToken){
    
      try {
        const response = await fetch("http://localhost:3000/login", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
          },
          body: JSON.stringify({ 
                  email_address: email,
                  password: password,
          }),
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          setServerError(result.message || "Login failed. Please try again.");
          return;
        }
        
        navigate('/allwritings')
      
      } catch (error) {
        console.error("Request failed", error);
        setServerError("Could not reach the server. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const passwordIcon = showPassword ? (
    <EyeClosed className="text-white" size={18} />
  ) : (
    <Eye className="text-white" size={18} />
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex max-w-md flex-col gap-4 p-6"
    >
      <p className="mb-4 text-xl font-bold">
        Log into your element and start writing...
      </p>

      <FormInput
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />

      <FormInput
        label="Password"
        type= { showPassword ? "text":"password" }
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        icon = {passwordIcon}
        onIconClick = { () => setShowPassword((prev) => !prev ) }
      />

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <button
        type="submit"
        disabled={isLoading}
        className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}