// Cloudflare Pages Function: /api/certificates
// Full CRUD API for Certifications backed by Cloudflare D1 Database

export async function onRequestGet({ env }) {
  try {
    if (!env.DB) {
      return new Response(JSON.stringify({ error: "Cloudflare D1 Database binding 'DB' not configured." }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const { results } = await env.DB.prepare("SELECT * FROM certifications ORDER BY created_at DESC").all();
    return new Response(JSON.stringify({ success: true, data: results }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

export async function onRequestPost({ env, request }) {
  try {
    if (!env.DB) {
      return new Response(JSON.stringify({ error: "Cloudflare D1 binding 'DB' required." }), { status: 500 });
    }

    const body = await request.json();
    const id = body.id || `cert-${Date.now()}`;
    const title_th = body.title_th || body.title;
    const title_en = body.title_en || body.title;
    const issuer_th = body.issuer_th || body.issuer;
    const issuer_en = body.issuer_en || body.issuer;
    const issue_date = body.issue_date || body.issueDate;
    const credential_id = body.credential_id || body.credentialId || '';
    const pdf_url = body.pdf_url || body.pdfUrl || '';
    const skills = Array.isArray(body.skills) ? body.skills.join(',') : (body.skills || '');

    const stmt = env.DB.prepare(`
      INSERT INTO certifications (id, title_th, title_en, issuer_th, issuer_en, issue_date, credential_id, pdf_url, skills)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id, title_th, title_en, issuer_th, issuer_en, issue_date, credential_id, pdf_url, skills);

    await stmt.run();

    return new Response(JSON.stringify({ success: true, id }), {
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

export async function onRequestPut({ env, request }) {
  try {
    if (!env.DB) {
      return new Response(JSON.stringify({ error: "Cloudflare D1 binding 'DB' required." }), { status: 500 });
    }

    const body = await request.json();
    const { id, title_th, title_en, issuer_th, issuer_en, issue_date, credential_id, pdf_url, skills } = body;
    const skillsStr = Array.isArray(skills) ? skills.join(',') : skills;

    const stmt = env.DB.prepare(`
      UPDATE certifications
      SET title_th = ?, title_en = ?, issuer_th = ?, issuer_en = ?, issue_date = ?,
          credential_id = ?, pdf_url = ?, skills = ?
      WHERE id = ?
    `).bind(title_th, title_en, issuer_th, issuer_en, issue_date, credential_id, pdf_url, skillsStr, id);

    await stmt.run();

    return new Response(JSON.stringify({ success: true, updated: id }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

export async function onRequestDelete({ env, request }) {
  try {
    if (!env.DB) {
      return new Response(JSON.stringify({ error: "Cloudflare D1 binding 'DB' required." }), { status: 500 });
    }

    const url = new URL(request.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return new Response(JSON.stringify({ error: "Missing 'id' query parameter" }), { status: 400 });
    }

    const stmt = env.DB.prepare("DELETE FROM certifications WHERE id = ?").bind(id);
    await stmt.run();

    return new Response(JSON.stringify({ success: true, deleted: id }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
