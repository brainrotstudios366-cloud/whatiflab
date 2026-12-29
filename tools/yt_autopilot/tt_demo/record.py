"""Records the demo: open the uploader, review account + caption, choose privacy, post, wait for PUBLISH_COMPLETE."""
import asyncio, sys
from playwright.async_api import async_playwright

async def main(out):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 1280, "height": 860}, record_video_dir=out, record_video_size={"width": 1280, "height": 860})
        pg = await ctx.new_page()
        await pg.goto("http://127.0.0.1:8787/"); await pg.wait_for_timeout(4000)
        await pg.evaluate("document.getElementById('v').play()"); await pg.wait_for_timeout(4000)
        await pg.click("#t"); await pg.keyboard.press("End"); await pg.wait_for_timeout(1500)
        opts = await pg.eval_on_selector_all("#p option", "os=>os.map(o=>o.value).filter(Boolean)")
        await pg.select_option("#p", opts[-1] if "PUBLIC_TO_EVERYONE" not in opts else "PUBLIC_TO_EVERYONE"); await pg.wait_for_timeout(1200)
        for k in ("#c",):
            if await pg.is_enabled(k): await pg.check(k)
        await pg.wait_for_timeout(1200)
        await pg.click("#post")
        try:
            await pg.wait_for_function("document.getElementById('st') && /PUBLISH_COMPLETE|FAILED/.test(document.getElementById('st').textContent)", timeout=150000)
        except Exception:
            pass
        await pg.wait_for_timeout(4000)
        print("Ergebnis:", await pg.inner_text("#res"))
        await ctx.close(); await b.close()

asyncio.run(main(sys.argv[1]))
