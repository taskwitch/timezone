// Shareable-URL state: query params <-> app state, no reload, no server.
//
//   ?sdt=2026-08-08T14:30&stz=America/New_York&dtz=Asia/Tokyo&title=Standup+Time
//
// sdt is the local wall-clock reading in stz (no offset suffix - the offset is implied
// by stz + the date/time, matching zonedTimeToUtc's input contract directly).
// title is only present when the user has overridden the auto-generated
// "City Time to City Time" heading, so a shared link reproduces their custom title too.
// Transient UI state (which side the map/search is targeting, 12h/24h display) is
// deliberately left out of the URL - it isn't "the conversion" being shared.

function loadInitialState() {
    const params = new URLSearchParams(location.search);
    const sdt = params.get("sdt");
    const stz = params.get("stz");
    const dtz = params.get("dtz");
    const title = params.get("title");
    const customTitle = title && title.trim() ? title.trim() : null;

    if (sdt && stz && dtz && sdt.includes("T") && isValidTimeZone(stz) && isValidTimeZone(dtz)) {
        const [srcDate, srcTime] = sdt.split("T");
        return { srcDate, srcTime, srcTz: stz, dstTz: dtz, customTitle };
    }

    const now = new Date();
    const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    return {
        srcDate: dateStringInZone(now, detectedTz),
        srcTime: timeStringInZone(now, detectedTz),
        srcTz: detectedTz,
        dstTz: detectedTz === "UTC" ? "America/New_York" : "UTC",
        customTitle,
    };
}

function syncUrl(state) {
    const params = new URLSearchParams();
    params.set("sdt", `${state.srcDate}T${state.srcTime}`);
    params.set("stz", state.srcTz);
    params.set("dtz", state.dstTz);
    if (state.customTitle) params.set("title", state.customTitle);
    const url = `${location.pathname}?${params.toString()}`;
    history.replaceState(null, "", url);
}
