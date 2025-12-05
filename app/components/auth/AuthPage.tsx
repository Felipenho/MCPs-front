"use client";
import { useState } from "react";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";

export default function AuthPage() {
  const [showLogin, setShowLogin] = useState(true);

  return showLogin ? (
    <LoginForm onSwitchToRegister={() => setShowLogin(false)} />
  ) : (
    <RegisterForm onSwitchToLogin={() => setShowLogin(true)} />
  );
}
