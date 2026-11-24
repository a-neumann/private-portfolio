import logoUrl from "../assets/logo.svg";

export function Head() {
    return (
        <>
            <link rel="icon" href={logoUrl} />
            <link
                rel="preload"
                href="/fonts/Switzer-Light.woff2"
                as="font"
                type="font/woff2"
                crossOrigin="anonymous"
            />
            <link
                rel="preload"
                href="/fonts/Switzer-LightItalic.woff2"
                as="font"
                type="font/woff2"
                crossOrigin="anonymous"
            />
        </>
    );
}
