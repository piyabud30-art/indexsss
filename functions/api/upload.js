// Cloudflare Pages Function: /api/upload
// Handles Image and PDF File Uploads to Cloudflare R2 Storage

export async function onRequestPost({ env, request }) {
  try {
    if (!env.PORTFOLIO_BUCKET) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: "Cloudflare R2 Bucket binding 'PORTFOLIO_BUCKET' not configured." 
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return new Response(JSON.stringify({ error: "Content-Type must be multipart/form-data" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return new Response(JSON.stringify({ error: "No file provided in form-data" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const filename = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
    const fileType = file.type || "application/octet-stream";

    // Put file into Cloudflare R2 Bucket
    await env.PORTFOLIO_BUCKET.put(filename, file.stream(), {
      httpMetadata: {
        contentType: fileType
      }
    });

    // Public URL format (assuming R2 Custom Domain or public bucket endpoint)
    const publicUrl = `/api/files/${filename}`;

    return new Response(JSON.stringify({
      success: true,
      url: publicUrl,
      filename: filename,
      size: file.size,
      mimeType: fileType
    }), {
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
