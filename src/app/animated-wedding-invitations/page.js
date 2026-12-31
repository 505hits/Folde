import TopicPage from "@/components/TopicPage";
import { topicMetadata } from "@/lib/seo";
import { topicContent } from "@/lib/topic-content";

export const metadata = topicMetadata("en", "animated", topicContent.en.animated);

export default function Page() {
  return <TopicPage topic="animated" />;
}
