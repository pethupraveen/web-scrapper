"""Exercise the deployed UI using fixture rows and the real prepare/export APIs."""

import asyncio
import argparse
from pathlib import Path

from playwright.async_api import async_playwright


async def main(base="https://web-scrapper-umber.vercel.app"):
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        page = await browser.new_page(accept_downloads=True)
        errors = []
        product_requests = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        async def product(route):
            body = route.request.post_data_json
            product_requests.append(body)
            if body["value"] == "B09G9BL5CD":
                await route.fulfill(status=502, json={"error": "Simulated temporary browser failure"})
                return
            await route.fulfill(json={"rows": [{"ASIN": body["value"], "Status": "Success",
                "Title": "UI verification fixture", "Price": "₹100", "Rating": "4",
                "ReviewCount": "10", "Bullets": "Example", "URL": "https://www.amazon.in/"}],
                "logs": [], "method": "browser"})

        await page.route("**/api/cloud/scrape", product)
        await page.goto(base, wait_until="networkidle")

        assert await page.locator('.demo-tab').count() == 2
        await page.locator('[data-tab="flipkart"]').click()
        assert await page.locator('#flipkart-panel').is_visible()
        await page.locator('[data-tab="amazon"]').click()

        await page.locator("#amazon-asins").fill("B0CHX1W1XY\nB09G9BL5CD\nB0BDHWDR12")
        await page.locator("#amazon-run").click()
        await page.wait_for_function(
            "document.getElementById('progress-count').textContent === '3 / 3'", timeout=60000)

        assert await page.locator("#results-body tr").count() == 3
        logs = await page.locator("#log-output").inner_text()
        assert "Completed: 2/3 successful" in logs, logs
        # The 502 is retried once before the row is marked failed.
        assert "retrying" in logs, logs
        assert product_requests[0]['prefer_browser'] is False
        # One ASIN answering only to the browser switches the rest over.
        assert all(body['prefer_browser'] for body in product_requests[2:]), product_requests

        for format in ("csv", "xlsx"):
            async with page.expect_download() as info:
                await page.locator(f"#download-{format}").click()
            download = await info.value
            assert await download.failure() is None
            print(f"UI download verified: {format}")

        assert not errors, errors
        await page.screenshot(path=str(Path('.vercel') / 'ui-smoke.png'), full_page=True)
        print("UI batch, retry, CSV, Excel and JavaScript checks passed")
        await browser.close()


async def run(local=False):
    if not local:
        return await main()
    import uvicorn
    from webapp import app as app_module

    app_module.CLOUD = True
    server = uvicorn.Server(uvicorn.Config(app_module.app, host="127.0.0.1", port=8765, log_level="error"))
    task = asyncio.create_task(server.serve())
    try:
        while not server.started:
            if task.done():
                await task
            await asyncio.sleep(0.05)
        await main("http://127.0.0.1:8765")
    finally:
        server.should_exit = True
        await task


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--local", action="store_true")
    args = parser.parse_args()
    asyncio.run(run(args.local))
