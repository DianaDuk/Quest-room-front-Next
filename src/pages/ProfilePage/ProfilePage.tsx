"use client";

import { useEffect, useState } from "react";
import { Box, Flex, Heading, Text, Button, Image, Input, Divider } from "@chakra-ui/react";
import { fetchUserData, fetchUserOrders, updateUserData } from "@/app/server/profile-actions";
import { UserData } from "@/types/profile";
import { Orders } from "@/types/orders";
// import { cancelOrder, payOrder } from "@/app/server/order-actions";
import { cancelOrder } from "@/app/server/order-actions";
import { loadStripe } from "@stripe/stripe-js";
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function ProfilePage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: "", surname: ""});
  const [orders, setOrders] = useState<Orders[]>([]);

  
useEffect(() => { 
  const fetchProfile = async () => { 
    try { 
      const data = await fetchUserData() 
      setUser(data) 
      setFormData({name: data.name, surname: data.surname}) 
    } catch (error) { 
      alert("Не удалось загрузить данные пользователя") 
      console.log(error) 
    } 
  } 
  fetchProfile() 
}, []);

useEffect(() => {
  const fetchOrders = async () => {
    try {
      const data = await fetchUserOrders()
      setOrders(data);
    } catch (error) {
      alert("Ошибка при загрузке заказов")
      console.log(error);
    }
  };
  fetchOrders()
}, [])

  const handleEditToggle = () => setEditMode(!editMode);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

    const handleSave = async () => {
  try {
    const updated = await updateUserData(formData);
    setUser(updated);
    setEditMode(false);
    alert("Данные успешно обновлены");
  } catch (err) {
    alert("Ошибка при сохранении данных");
  }
};

  const handleCancel = () => {
    if(user) {
      setFormData({name: user.name, surname: user.surname});
    }
    setEditMode(false);
  };

  const handleCancelOrder = async (orderId: number) => {
    try {
      await cancelOrder(orderId);
      alert("Заказ отменён");
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch (err: any) {
      alert(err.message || "Ошибка при отмене заказа")
    }
  };

  if (!user) return <Text>Загрузка...</Text>;

  const now = new Date();
  const activeOrders = orders.filter(o => new Date(o.bookingDate) > now);
  const pastOrders = orders.filter(o => new Date(o.bookingDate) <= now);

  // const handlePay = async (orderId: number, amount: number) => {
  //   try {
  //     const {sessionId} = await payOrder(orderId, amount);
  //     const stripe = await stripePromise;
  //     await stripe?.redirectToCheckout({sessionId})
  //   } catch (err: any) {
  //     alert(err.message || "Ошибка при оплате");
  //   }
  // };

    const handlePay = async (sessionId: string) => {
    try {
      const stripe = await stripePromise;
      await stripe?.redirectToCheckout({sessionId})
    } catch (err: any) {
      alert(err.message || "Ошибка при оплате");
    }
  };

  return (
    <Box p={6} >
      <Flex align="center" justify="center" gap={12} borderBottom="1px solid #ccc" pb={4} mb={6}>
        {/* Левая половина — картинка */}
        <Box flex="1" display="flex" justifyContent="center">
          <Image src="/person.svg" alt="User" width={150} height={150} />
        </Box>

        <Divider orientation="vertical" borderColor="#ccc" height={200} />

        {/* Правая половина — данные */}
        <Box flex="1" textAlign="center">
          {editMode ? (
            <Box>
              <Text mb={2} fontSize="lg">Имя:</Text>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                style={{ padding: "8px", marginBottom: "12px", width: "100%" }}
              />
              <Text mb={2} fontSize="lg">Фамилия:</Text>
              <Input
                type="text"
                name="surname"
                value={formData.surname}
                onChange={handleChange}
                style={{ padding: "8px", marginBottom: "12px", width: "100%" }}
              />
              <Button mt={2} colorScheme="orange" onClick={handleSave}>
                Сохранить
              </Button>
              <Button mt={2} ml={5} colorScheme="orange" variant="outline" onClick={handleCancel}>
                Отменить
              </Button>
            </Box>
          ) : (
            <Box >
              <Heading size="lg" mb={2}>
                {user.name} {user.surname}
              </Heading>
              <Text fontSize="lg"><Text as="span" fontSize={22} textDecoration="underline" fontStyle="italic">Email:</Text>{" "} {user.email}</Text>
              {user.phone && <Text fontSize="lg"><Text as="span" fontSize={22} textDecoration="underline" fontStyle="italic">Телефон:</Text>{" "} {user.phone}</Text>}
              <Button mt={6} colorScheme="orange" onClick={handleEditToggle}>
                Редактировать
              </Button>
            </Box>
          )}
        </Box>
      </Flex>

    {/* Заказы */}
      <Box mt={10}>
        <Heading size="md" mb={4}>
          АКТИВНЫЕ ЗАКАЗЫ
        </Heading>
        {activeOrders.length === 0 ? (
          <Text>У вас пока нет активных заказов</Text>
        ) : (
          <Flex direction="column" gap={4}>
            {activeOrders.map((order) => (
              <Box
                key={order.id}
                p={4}
                border="1px solid orange"
                borderRadius="md"
                bg="#2B2A2A"
              >
                <Text fontWeight="bold" fontSize={20}>{order.quest.title}</Text>
                <Text><Text as="span" fontSize={17} textDecoration="underline" fontStyle="italic">Дата:</Text>{" "} {new Date(order.bookingDate).toLocaleString()}</Text>
                <Text><Text as="span" fontSize={17} textDecoration="underline" fontStyle="italic">Участников:</Text>{" "} {order.participants}</Text>
               
                <Flex mt={5} gap={3}>
                  <Button 
                    flex={1} 
                    size="sm"
                    colorScheme="red" 
                    onClick={() => handleCancelOrder(order.id)}
                  >
                    Отменить заказ
                  </Button>

                  {order.paymentStatus === "pending" ? (
                    <Button
                      flex={1} 
                      size="sm" 
                      colorScheme="orange"
                      // onClick={() => handlePay(order.id, order.quest.amount)}
                      onClick={() => handlePay(order.stripeSessionId!)}
                    >
                      Оплатить заказ
                    </Button>
                  ) : (
                    <Text flex={1} color="green.400" fontWeight="600" textAlign="center" lineHeight="32px">
                      Оплачено
                    </Text>
                  )}
                </Flex>
              </Box>
            ))}
          </Flex>
        )}
      </Box>

      <Box mt={10}>
        <Heading size="md" mb={4}>
          ИСТОРИЯ ЗАКАЗОВ
        </Heading>
        {pastOrders.length === 0 ? (
          <Text>История заказов пуста</Text>
        ) : (
          <Flex direction="column" gap={4}>
            {pastOrders.map((order) => (
              <Box 
                key={order.id} 
                p={4} 
                border="1px solid gray" 
                borderRadius="md" bg="#1F1D1D"
              >
                <Text fontWeight="bold" fontSize={20}>{order.quest.title}</Text>
                <Text><Text as="span" fontSize={17} textDecoration="underline" fontStyle="italic">Дата:</Text>{" "} {new Date(order.bookingDate).toLocaleString()}</Text>
                <Text><Text as="span" fontSize={17} textDecoration="underline" fontStyle="italic">Участников:</Text>{" "} {order.participants}</Text>
                </Box>
            ))}
          </Flex>
        )}
      </Box>
    </Box>
  );
}