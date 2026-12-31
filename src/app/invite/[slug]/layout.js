import { database } from "@/lib/server-database";
import { shareCopy } from "@/lib/share-copy.mjs";

// Reads two short text fields only, never the whole wedding.
async function guestLanguage(slug) {
    if (!/^[a-z0-9][a-z0-9-]{1,200}$/i.test(slug)) return "en";
    try {
        const { data } = await database().from("orders")
            .select("published:details->publishedData->>language,draft:details->>language")
            .eq("slug", slug).maybeSingle();
        return data?.published || data?.draft || "en";
    } catch {
        return "en"; // the card must never stop an invitation from opening
    }
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    // WhatsApp / Web Share preview card, in the language of the invitation.
    const { title, description } = shareCopy(await guestLanguage(slug));
    return {
        title,
        description,
        openGraph: { title, description, type: "website" },
        twitter: { card: "summary_large_image", title, description },
        robots: {
            index: false,
            follow: false,
        },
    };
}

export default function InviteLayout({ children }) {
    return <>{children}</>;
}
