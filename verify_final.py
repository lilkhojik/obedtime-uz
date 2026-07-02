import asyncio
from playwright.async_api import async_playwright
import os

async def verify():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        # 1. Verify Site Rendering
        await page.goto("http://localhost:3000")
        await page.wait_for_selector("#hero-title")
        print("Site loaded.")
        await page.screenshot(path="verification/final_site_hero.png")
        
        # Scroll to different sections
        await page.evaluate("window.scrollTo(0, 1000)")
        await asyncio.sleep(1)
        await page.screenshot(path="verification/final_site_about_features.png")
        
        await page.evaluate("window.scrollTo(0, 2500)")
        await asyncio.sleep(1)
        await page.screenshot(path="verification/final_site_menu.png")

        # 2. Verify Admin Panel (WordPress-like)
        await page.goto("http://localhost:3000/admin")
        await page.fill("#admin-username", "admin")
        await page.fill("#admin-password", "admin123")
        await page.click("button:has-text('Войти')")
        await page.wait_for_selector("#admin-dashboard")
        print("Admin login successful.")
        
        await page.click("#btn-content")
        await page.wait_for_selector("#ru-hero-title")
        await page.screenshot(path="verification/final_admin_editor.png")
        
        # 3. Security Check: Data folder should not be accessible
        response = await page.request.get("http://localhost:3000/data/leads.json")
        if response.status == 404:
            print("SECURITY SUCCESS: Data folder is protected.")
        else:
            print(f"SECURITY FAILURE: Data folder is accessible! Status: {response.status}")
            
        await browser.close()

if __name__ == "__main__":
    try:
        asyncio.run(verify())
    except Exception as e:
        print(f"Error: {e}")
