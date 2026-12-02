import { usePageContext } from "vike-react/usePageContext";

const previewPath = "/social-preview.png";
const previewAlt = "A silver gradient square on a warm gray background";

export function Head() {
    const {
        config: { title, description },
        urlParsed,
    } = usePageContext();
    const origin = import.meta.env.VITE_SITE_URL || urlParsed.origin;
    const pageUrl = origin ? new URL("/", origin).href : undefined;
    const previewUrl = pageUrl
        ? new URL(previewPath, pageUrl).href
        : previewPath;

    return (
        <>
            {pageUrl && (
                <>
                    <link rel="canonical" href={pageUrl} />
                    <meta property="og:url" content={pageUrl} />
                </>
            )}
            <meta property="og:type" content="website" />
            <meta property="og:image" content={previewUrl} />
            <meta property="og:image:type" content="image/png" />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={previewAlt} />
            <meta name="twitter:card" content="summary_large_image" />
            {typeof title === "string" && (
                <meta name="twitter:title" content={title} />
            )}
            {typeof description === "string" && (
                <meta name="twitter:description" content={description} />
            )}
            <meta name="twitter:image" content={previewUrl} />
            <meta name="twitter:image:alt" content={previewAlt} />
        </>
    );
}
