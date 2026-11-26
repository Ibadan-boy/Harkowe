
import { useState } from "react";
import Login from "./Login";
import SignUp from "./SignUp";

export default function OnBoarding() {
  const [isLogin, setIsLogin] = useState(true);

  const toggleForm = () => {
    setIsLogin((prev) => !prev);
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center">
      <div className="w-full max-w-md px-6">
        {isLogin ? <Login /> : <SignUp />}

        <p className="mt-4 text-center text-sm text-white">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}{" "}

          <button
            type="button"
            onClick={toggleForm}
            className="font-medium text-green-600 hover:underline"
          >
            {isLogin ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
}
