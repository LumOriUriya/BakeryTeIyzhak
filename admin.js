/* BakeryTeIyzhak admin: Google sign-in (LumOriUriya@gmail.com only), menu products with photos, site settings.
   Same pattern as the other Lumou sites. Writes are enforced by RLS in supabase/setup.sql, not by this file. */
(function () {
  const ADMIN_EMAIL = "lumoriuriya@gmail.com";
  const B = window.BRAND, D = window.DB;
  const sb = window.supabase.createClient(D.url, D.key);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ils = (n) => (n == null ? "" : "₪" + Number(n).toLocaleString("he-IL"));
  const table = () => sb.schema(D.schema).from("products");
  const sitePhoto = (r) => (r.slug ? "img/menu/" + r.slug + ".jpg" : "");
  let rows = [], editing = null;
  let photos = []; // { url } already stored, or { file, origUrl } new

  const CAT = Object.fromEntries(window.CATS.map((c) => [c.id, c.name.he]));
  $("f_category").innerHTML = window.CATS.map((c) => `<option value="${c.id}">${esc(c.name.he)}</option>`).join("");

  function toast(t) {
    const el = $("toast"); el.textContent = t; el.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  // ---------- auth ----------
  async function route() {
    const { data } = await sb.auth.getSession();
    const email = data.session?.user?.email?.toLowerCase();
    if (email && email !== ADMIN_EMAIL) {
      await sb.auth.signOut();
      $("loginMsg").textContent = `${email} לא מורשה. הכניסה רק עם LumOriUriya@gmail.com.`;
      return route();
    }
    $("loginView").hidden = !!email;
    $("appView").hidden = !email;
    if (email) load();
  }
  $("googleBtn").onclick = async () => {
    $("loginMsg").textContent = "";
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: location.origin + location.pathname, queryParams: { login_hint: ADMIN_EMAIL, prompt: "select_account" } },
    });
    if (error) $("loginMsg").textContent = error.message;
  };
  $("logoutBtn").onclick = async () => { await sb.auth.signOut(); route(); };

  // ---------- list ----------
  async function load() {
    $("list").innerHTML = `<p class="empty">טוען…</p>`;
    const { data, error } = await table().select("*").order("sort").order("id");
    if (error) { $("list").innerHTML = `<p class="empty">שגיאה בטעינה: ${esc(error.message)}<br>אם הטבלה עוד לא קיימת, צריך להריץ את supabase/setup.sql ולהוסיף את bakery_telyzhak ל-Exposed schemas.</p>`; return; }
    rows = data;
    $("countLine").textContent = `${rows.length} מוצרים · ${rows.filter((r) => r.active).length} מוצגים באתר`;
    $("list").innerHTML = rows.length ? rows.map((r) => `
      <div class="row" data-id="${r.id}" tabindex="0" role="button">
        <img src="${esc(r.images?.[0] || sitePhoto(r))}" alt="" loading="lazy" />
        <div><b>${esc(r.name)}</b><small>${esc(r.unit || "")}</small><span class="sr"> · עריכה</span></div>
        <span class="hide-sm muted">${esc(CAT[r.category] || "")}</span>
        <span class="price">${ils(r.price)}</span>
        <span class="hide-sm muted">${r.name_en ? "EN" : ""} ${r.name_ru ? "RU" : ""} ${r.name_ar ? "AR" : ""}</span>
        <span class="pill ${r.active ? "on" : "off"}">${r.active ? "מוצג" : "מוסתר"}</span>
      </div>`).join("") : `<p class="empty">אין עדיין מוצרים בבסיס הנתונים; האתר מציג את התפריט המובנה. לחצו על "מוצר חדש".</p>`;
  }
  const openRow = (e) => { const row = e.target.closest(".row"); if (row) openEdit(rows.find((r) => r.id === +row.dataset.id)); };
  $("list").onclick = openRow;
  $("list").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openRow(e); } };

  // ---------- photos ----------
  function renderPhotos() {
    const fallback = !photos.length && editing && sitePhoto(editing);
    $("photos").innerHTML = fallback
      ? `<div class="ph"><img src="${esc(fallback)}" alt="התמונה הקיימת באתר" /><div class="bar2"><span class="muted">התמונה הקיימת באתר</span></div></div>`
      : photos.map((p, i) => `<div class="ph${i === 0 ? " main" : ""}">
        <img src="${esc(p.url || p.origUrl)}" alt="תמונה ${i + 1}" />
        <div class="bar2">
          ${i > 0 ? `<button type="button" data-act="main" data-i="${i}">ראשית</button>` : `<span class="muted">ראשית</span>`}
          <button type="button" data-act="del" data-i="${i}" aria-label="הסרת תמונה ${i + 1}">✕</button>
        </div></div>`).join("");
  }
  $("photos").onclick = (e) => {
    const b = e.target.closest("button[data-act]"); if (!b) return;
    const i = +b.dataset.i;
    if (b.dataset.act === "del") photos.splice(i, 1);
    if (b.dataset.act === "main") photos.unshift(photos.splice(i, 1)[0]);
    renderPhotos();
  };
  $("imgFile").onchange = (e) => {
    const files = [...e.target.files]; e.target.value = "";
    photos.push(...files.map((file) => ({ file, origUrl: URL.createObjectURL(file) })));
    renderPhotos();
  };

  async function upload(file) {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await sb.storage.from(D.bucket).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return sb.storage.from(D.bucket).getPublicUrl(path).data.publicUrl;
  }

  // ---------- edit ----------
  const TRF = ["name_en", "name_ru", "name_ar"];
  const F = ["name", "category", "price", "unit", "slug", "sort", ...TRF];
  function openEdit(r) {
    editing = r || null;
    $("editTitle").textContent = r ? "עריכת מוצר" : "מוצר חדש";
    const d = r || { name: "", category: window.CATS[0].id, price: "", unit: "", slug: "", sort: (rows.at(-1)?.sort || 0) + 10, active: true, images: [] };
    F.forEach((k) => ($("f_" + k).value = d[k] ?? ""));
    $("f_active").checked = d.active;
    photos = (d.images || []).map((url) => ({ url }));
    renderPhotos();
    $("deleteBtn").hidden = !r;
    $("editMsg").textContent = "";
    $("editDlg").showModal();
  }
  $("addBtn").onclick = () => openEdit(null);
  $("cancelBtn").onclick = () => $("editDlg").close();

  $("editForm").onsubmit = async (e) => {
    e.preventDefault();
    const slug = $("f_slug").value.trim().replace(/^.*\/product\//, "").replace(/[^A-Za-z0-9_-]/g, "");
    if (!photos.length && !slug) { $("editMsg").textContent = "צריך תמונה (או מזהה מוצר קיים באתר ההזמנות)."; return; }
    const btn = $("saveBtn"); btn.disabled = true; $("editMsg").textContent = "";
    try {
      const images = [];
      for (const p of photos) images.push(p.url || await upload(p.file));
      const price = $("f_price").value.trim();
      const rec = {
        name: $("f_name").value.trim(), category: $("f_category").value,
        price: price === "" ? null : Math.round(+price * 100) / 100,
        unit: $("f_unit").value.trim(), slug, sort: Math.round(+$("f_sort").value || 0),
        ...Object.fromEntries(TRF.map((k) => [k, $("f_" + k).value.trim()])),
        active: $("f_active").checked, images, updated_at: new Date().toISOString(),
      };
      const { error } = editing ? await table().update(rec).eq("id", editing.id) : await table().insert(rec);
      if (error) throw error;
      $("editDlg").close(); toast("נשמר, מופיע באתר"); load();
    } catch (err) {
      $("editMsg").textContent = err.message || String(err);
    } finally { btn.disabled = false; }
  };

  $("deleteBtn").onclick = async () => {
    if (!editing || !confirm(`למחוק את "${editing.name}"?`)) return;
    const { error } = await table().delete().eq("id", editing.id);
    if (error) { $("editMsg").textContent = error.message; return; }
    $("editDlg").close(); toast("נמחק"); load();
  };

  // ---------- site settings (no logo upload on purpose) ----------
  const settingsTable = () => sb.schema(D.schema).from("settings");
  const SK = ["phone", "whatsapp", "email", "instagram", "facebook"];
  let sData = {};
  $("settingsBtn").onclick = async () => {
    $("setMsg").textContent = "טוען…";
    const { data, error } = await settingsTable().select("data").eq("id", 1).maybeSingle();
    $("setMsg").textContent = error ? "טבלת ההגדרות עוד לא קיימת: צריך להריץ את supabase/setup.sql" : "";
    sData = data?.data || {};
    const v = { ...B, ...sData };
    SK.forEach((k) => ($("s_" + k).value = v[k] || ""));
    $("setDlg").showModal();
  };
  $("setCancel").onclick = () => $("setDlg").close();
  $("setForm").onsubmit = async (e) => {
    e.preventDefault();
    const btn = $("setSave"); btn.disabled = true; $("setMsg").textContent = "";
    try {
      const d = { ...sData };
      SK.forEach((k) => (d[k] = $("s_" + k).value.trim()));
      d.whatsapp = d.whatsapp.replace(/\D/g, "").replace(/^0/, "972");
      delete d.whatsappShow;
      const { error } = await settingsTable().upsert({ id: 1, data: d, updated_at: new Date().toISOString() });
      if (error) throw error;
      $("setDlg").close(); toast("נשמר, מופיע באתר");
    } catch (err) {
      $("setMsg").textContent = err.message || String(err);
    } finally { btn.disabled = false; }
  };

  sb.auth.onAuthStateChange(() => {});
  route();
})();
