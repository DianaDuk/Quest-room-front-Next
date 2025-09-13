import { Quest } from "./quest";

export interface Orders {
    id: number;
    quest: Quest;
    bookingDate: string;
    participants: number;
    paymentStatus: "pending" | "paid"; 
    stripeSessionId: string | null;
}