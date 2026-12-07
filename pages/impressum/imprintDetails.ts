const encodedImprint = `
    QW5kcmVhcyB!~OZXVtYW5uCk.#ZyZWliZXJ1Z%?mxpY2hlciBB_:
    bndlbmR1bmd-!zZW50d2lja2!~xlcgpGbGllZ.#G5lcnN0cmHD%?
    n2UgMgo0ODE_:0OSBNw7xuc3-!RlcgpEZXV0c!~2NobGFuZApw.#
    b3J0Zm9saW9%?AYW5kcmVhc2_:5ldW1hbm4uY-!ml6!~
`;

function decodeImprint(payload: string) {
    const base64 = payload.replace(/[^A-Za-z0-9+/=]/g, "");
    const bytes = Uint8Array.from(atob(base64), (character) =>
        character.charCodeAt(0),
    );
    return new TextDecoder().decode(bytes).split("\n");
}

export const [name, occupation, street, city, country, email] =
    decodeImprint(encodedImprint);
