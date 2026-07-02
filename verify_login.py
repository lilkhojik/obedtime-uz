import asyncio
from playwright.async_api import async_playwright
import os

async def verify():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        # Test default credentials
        await page.goto("http://localhost:3000/admin")
        await page.fill("#admin-username", "admin")
        await page.fill("#admin-password", "admin123")
        await page.click("button:has-text('Войти')")
        
        try:
            await page.wait_for_selector("#admin-dashboard", timeout=5000)
            print("SUCCESS: Default login works.")
        except:
            print("FAILURE: Default login failed.")
            await page.screenshot(path="verification/login_fail.png")
            
        await browser.close()

if __name__ == "__main__":
    try:
        asyncio.run(verify())
    except Exception as e:
        print(f"Error: {e}")
