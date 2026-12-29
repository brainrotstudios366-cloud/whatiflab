#!/usr/bin/env python3
"""RootWork Uploader – small web UI used to post the owner's own videos to TikTok (Direct Post),
following TikTok's Content Sharing Guidelines. Runs locally (python app.py <video.mp4> <caption-file>)."""
import json, os, sys, time, http.server, socketserver
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import requests, tiktok

KEY = os.environ.get("TT_KANAL", "kanal2")
VIDEO, CAPFILE = sys.argv[1], sys.argv[2]
API = tiktok.API
PAGE = r"""<!doctype html><html><head><meta charset="utf-8"><title>RootWork Uploader</title>
<style>
body{margin:0;font-family:system-ui,Segoe UI,Roboto,sans-serif;background:#f5f7fb;color:#13203b}
header{background:#13203b;color:#fff;padding:14px 28px;display:flex;align-items:center;gap:14px}
header b{font-size:20px} .wrap{max-width:1040px;margin:24px auto;display:grid;grid-template-columns:330px 1fr;gap:24px}
.card{background:#fff;border-radius:14px;box-shadow:0 2px 10px #0001;padding:20px}
video{width:100%;border-radius:10px;background:#000} label{font-weight:600;display:block;margin:14px 0 6px}
textarea{width:100%;height:120px;border:1px solid #ccd;border-radius:8px;padding:10px;font:14px system-ui;box-sizing:border-box}
select{width:100%;padding:10px;border-radius:8px;border:1px solid #ccd;font-size:15px}
.row{display:flex;align-items:center;gap:10px;margin:6px 0}.who{display:flex;align-items:center;gap:12px}
.who img{width:44px;height:44px;border-radius:50%} .muted{color:#667;font-size:13px}
button{background:#fe2c55;color:#fff;border:0;border-radius:8px;padding:13px 26px;font-size:16px;font-weight:700;cursor:pointer}
button:disabled{background:#ccc;cursor:not-allowed} .ok{background:#e8fff0;border:1px solid #2a9d4b;color:#185c2e;padding:12px;border-radius:8px;margin-top:14px}
.tag{display:inline-block;background:#eef3ff;border-radius:6px;padding:3px 8px;font-size:12px;margin-left:6px}
</style></head><body>
<header><b>RootWork Uploader</b><span class="muted" style="color:#9fb3d9">post your own math videos to TikTok</span>
<span style="margin-left:auto" id="conn"></span></header>
<div class="wrap"><div class="card"><video id="v" src="/video.mp4" controls muted></video>
<p class="muted" id="dur"></p></div>
<div class="card">
<div class="who" id="who">Loading TikTok account…</div>
<label for="t">Caption</label><textarea id="t"></textarea>
<label for="p">Who can view this video <span class="muted">(required)</span></label>
<select id="p"><option value="" selected disabled>Select privacy level</option></select>
<label>Allow users to</label>
<div class="row"><input type="checkbox" id="c"><span>Comment</span></div>
<div class="row"><input type="checkbox" id="d"><span>Duet</span></div>
<div class="row"><input type="checkbox" id="s"><span>Stitch</span></div>
<label>Disclose video content</label>
<div class="row"><input type="checkbox" id="cc"><span>This video promotes a brand, product or service</span></div>
<div class="row"><input type="checkbox" checked disabled><span>AI-generated content label</span><span class="tag">always on</span></div>
<p class="muted">By posting, you agree to TikTok's <a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank">Music Usage Confirmation</a>.</p>
<button id="post" disabled>Post to TikTok</button>
<div id="res"></div></div></div>
<script>
let info=null;
fetch('/api/creator').then(r=>r.json()).then(j=>{info=j;const d=j.data||{};
 document.getElementById('who').innerHTML=`<img src="${d.creator_avatar_url||''}"><div><b>${d.creator_nickname||''}</b><div class="muted">@${d.creator_username||''} · posting as this account</div></div>`;
 document.getElementById('conn').textContent='Connected with TikTok ✓';
 const sel=document.getElementById('p');(d.privacy_level_options||[]).forEach(o=>{const e=document.createElement('option');e.value=o;e.textContent={PUBLIC_TO_EVERYONE:'Everyone',MUTUAL_FOLLOW_FRIENDS:'Friends',FOLLOWER_OF_CREATOR:'Followers',SELF_ONLY:'Only me'}[o]||o;sel.appendChild(e)});
 ['c','d','s'].forEach((k,i)=>{if([d.comment_disabled,d.duet_disabled,d.stitch_disabled][i]){document.getElementById(k).disabled=true}});
 document.getElementById('dur').textContent='Max. video length for this account: '+(d.max_video_post_duration_sec||'?')+' s';
});
fetch('/api/caption').then(r=>r.text()).then(t=>document.getElementById('t').value=t);
document.getElementById('p').onchange=()=>document.getElementById('post').disabled=!document.getElementById('p').value;
document.getElementById('post').onclick=async()=>{const b=document.getElementById('post');b.disabled=true;b.textContent='Uploading…';
 const body={title:document.getElementById('t').value,privacy_level:document.getElementById('p').value,disable_comment:!document.getElementById('c').checked,
  disable_duet:!document.getElementById('d').checked,disable_stitch:!document.getElementById('s').checked,brand:document.getElementById('cc').checked};
 const j=await (await fetch('/api/post',{method:'POST',body:JSON.stringify(body)})).json();
 const res=document.getElementById('res');
 if(j.publish_id){res.innerHTML='<div class="ok">Uploaded ✓ – TikTok is processing your video. It can take a few minutes until it appears on your profile.<br><span class="muted">publish_id '+j.publish_id+'</span><br><b id="st">Status: checking…</b></div>';
  for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,4000));const s=await (await fetch('/api/status?id='+encodeURIComponent(j.publish_id))).json();
   const st=(s.data||{}).status;document.getElementById('st').textContent='Status: '+st;if(st==='PUBLISH_COMPLETE'||st==='FAILED')break;}
  b.textContent='Posted';} else {res.innerHTML='<div class="ok" style="background:#fff0f0;border-color:#d33;color:#900">'+JSON.stringify(j)+'</div>';b.textContent='Post to TikTok';b.disabled=false;}};
</script></body></html>"""


class H(http.server.BaseHTTPRequestHandler):
    def _send(self, code, body, ctype="application/json"):
        b = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)

    def log_message(self, *a):
        pass

    def do_GET(self):
        tok = tiktok.token(KEY); Hh = {"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"}
        if self.path == "/":
            self._send(200, PAGE, "text/html; charset=utf-8")
        elif self.path == "/video.mp4":
            self._send(200, open(VIDEO, "rb").read(), "video/mp4")
        elif self.path == "/api/caption":
            self._send(200, open(CAPFILE, encoding="utf-8").read(), "text/plain; charset=utf-8")
        elif self.path == "/api/creator":
            self._send(200, requests.post(f"{API}/post/publish/creator_info/query/", headers=Hh, json={}, timeout=60).text)
        elif self.path.startswith("/api/status"):
            pid = self.path.split("id=", 1)[1]
            import urllib.parse
            self._send(200, requests.post(f"{API}/post/publish/status/fetch/", headers=Hh, json={"publish_id": urllib.parse.unquote(pid)}, timeout=60).text)
        else:
            self._send(404, "{}")

    def do_POST(self):
        tok = tiktok.token(KEY); Hh = {"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"}
        b = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        data = open(VIDEO, "rb").read(); n = len(data)
        pi = {"title": b["title"][:2200], "privacy_level": b["privacy_level"], "disable_comment": b["disable_comment"],
              "disable_duet": b["disable_duet"], "disable_stitch": b["disable_stitch"], "is_aigc": True,
              "brand_content_toggle": False, "brand_organic_toggle": bool(b.get("brand"))}
        r = requests.post(f"{API}/post/publish/video/init/", headers=Hh, json={"post_info": pi,
                          "source_info": {"source": "FILE_UPLOAD", "video_size": n, "chunk_size": n, "total_chunk_count": 1}}, timeout=60).json()
        if r.get("error", {}).get("code") not in (None, "ok"):
            return self._send(200, json.dumps(r))
        requests.put(r["data"]["upload_url"], data=data, headers={"Content-Type": "video/mp4", "Content-Range": f"bytes 0-{n - 1}/{n}"}, timeout=600)
        self._send(200, json.dumps({"publish_id": r["data"]["publish_id"]}))


socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer(("127.0.0.1", 8787), H).serve_forever()
