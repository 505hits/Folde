import TopicPage from "@/components/TopicPage";
import { topicMetadata } from "@/lib/seo";
import { topicContent } from "@/lib/topic-content";

export const metadata = topicMetadata("en", "rsvp", topicContent.en.rsvp);

export default function Page() {
  return <TopicPage topic="rsvp" />;
}
