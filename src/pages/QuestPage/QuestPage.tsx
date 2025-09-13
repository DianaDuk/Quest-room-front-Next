"use client";

import {
  Box,
  Text,
  Image,
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Input,
  FormControl,
  FormLabel,
  Checkbox,
  useDisclosure,
  Flex,
  Divider,
  Stack
} from "@chakra-ui/react";
import { getQuestById } from "@/app/server/quest-actions";
import { createOrder, getBookedSlots } from "@/app/server/order-actions";
import { Quest } from "@/types/quest";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"

const formSchema = z.object({
  name: z.string().min(2, { message: "Имя должно содержать минимум 2 символа" }),
  phone: z
    .string()
    .regex(/^\+?\d{10,15}$/, { message: "Введите корректный номер телефона" }),
  participants: z.number().min(2, { message: "Минимум 2 участникa" }),
  agree: z.literal(true, { message: "Вы должны согласиться с условиями" })
});

type FormData = z.output<typeof formSchema>;

interface QuestPageProps {
  questId: string;
}

const QuestPage = ({ questId }: QuestPageProps) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [quest, setQuest] = useState<Quest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<FormData>({
    resolver: zodResolver(formSchema)
  });

  const timeSlots = ["11:30", "13:30", "15:30", "17:30", "19:30", "21:30"];

  const isSlotBooked = (slot: string): boolean => {
    if(!selectedDate) return false;
    const [hours, minutes] = slot.split(":").map(Number);
    const slotDate = new Date(selectedDate);
    slotDate.setHours(hours, minutes, 0, 0);
    return bookedSlots.some(
      (booked) => new Date(booked).getTime() === slotDate.getTime()
    );
  };

  const onSubmit: SubmitHandler<FormData> = async(data) => {
    if(!selectedDate || !selectedTime) {
      alert("Выберите дату и время");
      return;
    }
 
    const [hours, minutes] = selectedTime.split(":").map(Number);
    const bookingDate = new Date(selectedDate);
    bookingDate.setHours(hours, minutes, 0, 0);

    try {
    await createOrder({
      questId: Number(questId),
      participants: data.participants,
      bookingDate,
      name: data.name,
      phone: data.phone,
    });
    alert("Бронь успешно создана!");
    onClose();
  } catch (err: any) {
    alert(err.message);
  }
};

    useEffect(() => {
    const loadQuest = async () => {
      try {
        setLoading(true);
        const data = await getQuestById(questId);
        setQuest(data);
      } catch (err: any) {
        setError(err.message || "Ошибка загрузки квеста");
      } finally {
        setLoading(false);
      }
    };

    loadQuest();
  }, [questId]);

   useEffect(() => {
    if (selectedDate) {
      getBookedSlots(Number(questId), selectedDate.toISOString().split("T")[0])
        .then(setBookedSlots)
        .catch(() => alert("Ошибка при загрузке слотов"));
    }
  }, [selectedDate, questId]);

  if (loading) return <Text>Loading...</Text>;
  if (error) return <Text>Error loading quest</Text>;
  if (!quest) return <Text>No quest found</Text>;

  return (
    <Box
      bgImage={`url(${quest.image})`}
      bgSize="cover"
      bgPos="center"
      minH="100vh"
      w="100%"
      position="relative"
    >

      <Flex
        direction="column"
        position="absolute"
        left="50%"
        top="50%"
        transform="translate(-50%, -50%)"
        maxW="520px"
      >
        <Text color="#F2890F" fontSize="14px">
          {quest.category}
        </Text>
        <Text fontWeight="900" fontSize="92px" textTransform="uppercase">
          {quest.title}
        </Text>

        <Flex gap="10px" mt={4}>
          <Flex gap="7px" h="24px" align="center">
            <Image src="/clock.svg" alt="Duration" boxSize="24px" />
            <Text>{quest.duration} мин</Text>
          </Flex>
          <Divider orientation="vertical" borderColor="white" h="30px" />
          <Flex gap="7px" h="24px" align="center">
            <Image src="/person.svg" alt="Players" boxSize="24px" />
            <Text>{quest.players} чел</Text>
          </Flex>
          <Divider orientation="vertical" borderColor="white" h="30px" />
          <Flex gap="7px" h="24px" align="center">
            <Image src="/puzzle.svg" alt="Level" boxSize="24px" />
            <Text>{quest.level}</Text>
          </Flex>
        </Flex>

        <Text fontWeight="500" fontSize="15px" my="30px">
          {quest.description}
        </Text>

        <Stack direction="row" align="center" justify="space-between" w="100%" mb="16px">
      <Box>
        <Text fontSize="14px" color="gray.300">
          Цена
        </Text>
        <Text fontWeight="700" fontSize="20px" color="orange.300">
         {quest.amount} грн
        </Text>
      </Box>

        <Button
          onClick={onOpen}
          bg="#F28A0F"
          color="white"
          borderRadius="65px"
          w="250px"
          h="65px"
          fontWeight="800"
          fontSize="17px"
          textTransform="uppercase"
        >
          Забронировать
        </Button>
        </Stack>
      </Flex>

      {/* Модальное окно */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent
          bg="#1F1D1D"
          w="480px"
          h="900px"
          maxW="500px"
          p="40px"
          borderRadius="none"
        >
          <ModalHeader
            p="0"
            mb="30px"
            fontWeight="800"
            fontSize="28px"
            color="white"
          >
            Оставить заявку
          </ModalHeader>
          <ModalCloseButton top="40px" right="20px" color="#888" _hover={{ color: "#000" }} />

          <form onSubmit={handleSubmit(onSubmit)}>
            <ModalBody p="0">
              <FormControl mb="32px">
                <FormLabel fontSize="15px" mb="10px" color="white">
                  Ваше Имя
                </FormLabel>
                <Input
                  {...register("name")}
                  placeholder="Имя"
                  borderRadius="0"
                  border="1px solid #ddd"
                  p="15px"
                  color="white"
                />
                {errors.name && (
                  <Text color="red.400" fontSize="sm">
                    {errors.name.message}
                  </Text>
                )}
              </FormControl>

              <FormControl mb="32px">
                <FormLabel fontSize="15px" mb="10px" color="white">
                  Контактный телефон
                </FormLabel>
                <Input
                  {...register("phone")}
                  placeholder="Телефон"
                  type="tel"
                  borderRadius="0"
                  border="1px solid #ddd"
                  p="15px"
                  color="white"
                />
                {errors.phone && (
                  <Text color="red.400" fontSize="sm">
                    {errors.phone.message}
                  </Text>
                )}
              </FormControl>

              <FormControl mb="32px">
                <FormLabel fontSize="15px" mb="10px" color="white">
                  Количество участников
                </FormLabel>
                <Input
                  {...register("participants", { valueAsNumber: true })}
                  placeholder="Количество участников"
                  type="number"
                  borderRadius="0"
                  border="1px solid #ddd"
                  p="15px"
                  color="white"
                />
                {errors.participants && (
                  <Text color="red.400" fontSize="sm">
                    {errors.participants.message}
                  </Text>
                )}
              </FormControl>

              <FormControl mb="32px">
                <FormLabel fontSize="15px" mb="5px" color="white">
                   Дата бронирования
                </FormLabel>
                <Box>
                  <DatePicker 
                  selected={selectedDate}
                  onChange={(date:Date | null) => {
                    setSelectedDate(date);
                    setSelectedTime(null);
                  }}
                  dateFormat="dd.MM.yyyy"
                  minDate={new Date()}
                  placeholderText="Выберите дату"
                  className="date-picker-input"
                  />
                </Box>
              </FormControl>

              <FormControl mb="40px">
                <FormLabel fontSize="15px" mb="10px" color="white">
                  Время
                </FormLabel>
                <Flex gap={2} flexWrap="wrap">
                  {timeSlots.map((slot) => {
                    const booked = isSlotBooked(slot);
                    return (
                      <Button
                        key={slot}
                        onClick={() => !booked && setSelectedTime(slot)}
                        isDisabled={booked}
                        bg={
                          selectedTime === slot
                            ? "#F28A0F"
                            : booked
                            ? "gray.600"
                            : "gray.700"
                        }
                        color="white"
                        _hover={{ bg: booked ? "gray.600" : "#e07d0d" }}
                        borderRadius="8px"
                        size="sm"
                      >
                        {slot}
                      </Button>
                    );
                  })}
                </Flex>
              </FormControl>

              <Box mb={50} p={3} bg="#0f0f0f" borderRadius="6px">
                  <Text fontSize="14px" color="gray.300">Стоимость</Text>
                <Flex justify="space-between" align="center" mt="6px">
                  <Text>Цена за бронирование:</Text>
                  <Text fontWeight="700" color="orange.300">{quest.amount} грн</Text>
                </Flex>
              </Box>

              <ModalFooter p="0" justifyContent="center" mb="52px">
                <Button
                  type="submit"
                  bg="#F28A0F"
                  color="white"
                  _hover={{ bg: "#e07d0d" }}
                  maxW="219px"
                  w="100%"
                  fontSize="12px"
                  fontWeight="600"
                  textTransform="uppercase"
                  borderRadius="65px"
                  border="none"
                >
                  Отправить заявку
                </Button>
              </ModalFooter>

              <Checkbox
                {...register("agree")}
                colorScheme="orange"
                alignItems="flex-start"
                sx={{
                  ".chakra-checkbox__control": {
                    bg: "#F2890F",
                    border: "none",
                    borderRadius: "4px",
                    _checked: {
                      bg: "#C85C00",
                      border: "none"
                    },
                    _hover: {
                      bg: "#a64a00",
                      border: "none"
                    }
                  }
                }}
              >
                <Text fontSize="12px" color="#E5E5E5" lineHeight="1.4">
                  Я согласен с{" "}
                  <Box as="span" textDecoration="underline">
                    правилами обработки персональных данных
                  </Box>{" "}
                  и пользовательским соглашением
                </Text>
              </Checkbox>
              {errors.agree && (
                <Text color="red.400" fontSize="sm">
                  {errors.agree.message}
                </Text>
              )}
            </ModalBody>
          </form>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default QuestPage;
