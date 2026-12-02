export function Head() {
    return (
        <>
            <link
                rel="icon"
                type="image/png"
                sizes="64x64"
                href="/favicon.png"
            />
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
