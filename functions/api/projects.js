// Cloudflare Pages Function: /api/projects
// Full CRUD API for Projects backed by Cloudflare D1 Database

export async function onRequestGet({ env, request }) {
  try {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');

    let query = "SELECT * FROM projects ORDER BY created_at DESC";
    let stmt;

    if (category && category !== 'All') {
      query = "SELECT * FROM projects WHERE category = ? ORDER BY created_at DESC";
      stmt = env.DB ? env.DB.prepare(query).bind(category) : null;
    } else {
      stmt = env.DB ? env.DB.prepare(query) : null;
    }

    if (!env.DB) {
      return new Response(JSON.stringify({ error: "Cloudflare D1 Database binding 'DB' not configured." }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const { results } = await stmt.all();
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
    const id = body.id || `proj-${Date.now()}`;
    const title_th = body.title_th || body.title;
    const title_en = body.title_en || body.title;
    const category = body.category || 'Full-Stack';
    const description_th = body.description_th || body.description;
    const description_en = body.description_en || body.description;
    const tags = Array.isArray(body.tags) ? body.tags.join(',') : (body.tags || '');
    const image_url = body.image_url || body.image || '';
    const demo_url = body.demo_url || body.demoUrl || '';
    const github_url = body.github_url || body.githubUrl || '';

    const stmt = env.DB.prepare(`
      INSERT INTO projects (id, title_th, title_en, category, description_th, description_en, tags, image_url, demo_url, github_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id, title_th, title_en, category, description_th, description_en, tags, image_url, demo_url, github_url);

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
    const { id, title_th, title_en, category, description_th, description_en, tags, image_url, demo_url, github_url } = body;

    const tagsStr = Array.isArray(tags) ? tags.join(',') : tags;

    const stmt = env.DB.prepare(`
      UPDATE projects
      SET title_th = ?, title_en = ?, category = ?, description_th = ?, description_en = ?,
          tags = ?, image_url = ?, demo_url = ?, github_url = ?
      WHERE id = ?
    `).bind(title_th, title_en, category, description_th, description_en, tagsStr, image_url, demo_url, github_url, id);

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

    const stmt = env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(id);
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
