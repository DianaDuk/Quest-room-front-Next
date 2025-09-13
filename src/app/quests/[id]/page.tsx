import QuestPage from "@/pages/QuestPage/QuestPage";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function Quest({ params }: Props) {
  const {id} = await params;
  return <QuestPage questId={id} />;
}