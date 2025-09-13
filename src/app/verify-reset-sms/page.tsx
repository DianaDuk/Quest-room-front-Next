"use client"

import VerifyWithSms from "./VerifyWithSms";

export default function Page() {
    const handleLoginSuccess = (name: string) => {
    console.log("Пользователь вошел:", name);
    }
    return <VerifyWithSms  onLoginSuccess={handleLoginSuccess} />
}