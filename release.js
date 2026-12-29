// The one file to edit for a release. Empty values keep the page in its "공개 준비 중" state.
window.RELEASE = {
  version: "",        // "1.0.0"
  date: "",           // "2027-01-01"
  youtube: "",        // the id after watch?v=
  issues: "https://github.com/sam5ur/sam5ur.github.io/issues",   // the public list of known problems
  report: "https://script.google.com/macros/s/AKfycbzL2nohP6VxL76SRMKi-6FrPHHMPrlzb9uLVwvoDUGJAbHB_jhS4yqbO1gzocdbfxYS/exec",   // the web app of tools/feedback/receive.gs, https://script.google.com/macros/s/.../exec; empty hides the section
  bundle: false,   // true once the released game makes the F10 bundle: the form then asks for that zip
  files: [
    // { name: "게임 본체", file: "S5UR_1.0.0.zip", size: 0, sha256: "", url: "" },
  ],
  notes: [
    // { version: "1.0.0", date: "2027-01-01", items: ["첫 공개"] },
  ],
};
