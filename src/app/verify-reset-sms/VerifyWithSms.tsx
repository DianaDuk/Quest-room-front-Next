"use client";

import { useSendResetSms, useVerifyWithSms } from "@/app/server/auth-actions";
import { Box, Button, FormControl, FormLabel, Heading, Input } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface VerifyWithSmsProps {
  onLoginSuccess: (name: string) => void;
}

const VerifyWithSms = ({ onLoginSuccess }: VerifyWithSmsProps) => {
    const [step, setStep] = useState<"phone" | "verify">("phone");
    const [phone, setPhone] = useState("");
    const [code, setCode] = useState("");
    const router = useRouter();

   const handleSendCode = async () => {
  if (!phone || phone.trim().length < 10) {
    alert("Введите корректный номер телефона");
    return;
  }
  try {
    await useSendResetSms(phone);
    alert("Код отправлен на телефон");
    setStep("verify");
  } catch (err: any) {
    alert(err.message || "Ошибка при отправке SMS");
  }
};

    const handleVerifyCode = async () => {
        if(!code || code.trim().length === 0) {
            alert("Введите код");
            return; 
        }
        try {
            const result = await useVerifyWithSms(phone, code);
            console.log(result)
            if (result?.user?.name) {
               localStorage.setItem("userName", result.user.name);
            }
            alert("Вы успешно вошли в аккаунт");
            router.push("/")
        } catch (err: any) {
            alert(err.message || "Неверный код")
        }
    };

    return(
        <Box
        maxW="400px"
        mx="auto"
        mt="100px"
        p="30px"
        bg="#1F1D1D"
        borderRadius="md"
      >
        <Heading mb="30px" color="white" fontSize="24px" textAlign="center">
            Вход по телефону
        </Heading>

        {step === "phone" ? (
            <>
            <FormControl mb="20px">
                <FormLabel color="white">Телефон</FormLabel>
                <Input
                placeholder="+380XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                bg="#2B2A2A"
                color="white"
                borderRadius="md"
                border="1px solid #444"
                _placeholder={{ color: "gray.400" }}
                />
            </FormControl>
            <Button
                onClick={handleSendCode}
                bg="#F28A0F"
                color="white"
                width="100%"
                mt="10px"
                _hover={{ bg: "#e07d0d" }}
                >
                   Отправить код 
                </Button>
                </>
        ) : (
            <>
            <FormControl mb="20px">
                <FormLabel color="white">Код из SMS</FormLabel>
                <Input
                    placeholder="Введите код"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    bg="#2B2A2A"
                    color="white"
                    borderRadius="md"
                    border="1px solid #444"
                    _placeholder={{ color: "gray.400" }}
                    />
            </FormControl>

            <Button
                onClick={handleVerifyCode}
                bg="#F28A0F"
                color="white"
                width="100%"
                mt="10px"
                _hover={{ bg: "#e07d0d" }}
            >
                 Войти
            </Button>
            </>
        )}
        </Box>
    );
};

export default VerifyWithSms;