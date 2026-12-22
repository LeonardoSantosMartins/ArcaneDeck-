"""Run from the project root with Python Playwright and a local HTTP server.
Set ARCANE_WEBRTC=1 to test a real connection to the public signaling service.
"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = os.getenv("ARCANE_URL", "http://localhost:8090/ArcaneDeck-/")
errors = []

def client(browser, mobile=False):
    page = browser.new_page(
        viewport={"width": 844, "height": 390} if mobile else {"width": 1366, "height": 768},
        has_touch=mobile, is_mobile=mobile)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)
    return page

def room(page, nick, code=None):
    page.click("#playModes")
    page.click("#online")
    page.click("#private")
    page.fill("#nick", nick)
    if code:
        page.fill("#code", code)
        page.click("#join")
    else:
        page.click("#create")
        return page.inner_text(".code")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
    p = client(browser, True)
    p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    p.evaluate("""()=>{startRun()}""")
    save = json.loads(p.evaluate("localStorage.getItem(SAVE.k)"))
    # PeerJS rejects foreign Object/Array constructors from the game iframe.
    p.add_script_tag(url="./peerjs.min.js")
    assert p.evaluate("""()=>{
      const frame=document.createElement('iframe');
      document.body.append(frame);
      const codec=peerjs.util;
      const view=frame.contentWindow.JSON.parse('{"p":[{"hand":["javali"]}]}');
      const result=frame.contentWindow.JSON.parse('{"winner":1}');
      const wire=m=>codec.unpack(codec.pack(localPacket(m)));
      const ok=wire({t:'state',view}).view.p[0].hand[0]==='javali' &&
               wire({t:'end',result}).result.winner===1;
      frame.remove();
      return ok;
    }""")
    p.context.set_offline(True)
    p.reload()
    assert save == json.loads(p.evaluate("localStorage.getItem(SAVE.k)"))
    p.click("#resume")
    assert p.is_visible("#map")
    p.evaluate("toMenu()")
    p.set_viewport_size({"width":390,"height":844})
    p.wait_for_selector("#rotateNotice[open]")
    p.set_viewport_size({"width":844,"height":390})
    p.click("#playModes")
    p.click("#free")
    p.click("[data-ec-play]")
    assert p.evaluate("G.tn>0 && RUN.free")
    p.reload()
    print(p.evaluate(Path("tests/archetypes.js").read_text()))
    p.reload()
    print(p.evaluate(Path("tests/rules.js").read_text()))
    p.reload()
    print(p.evaluate(Path("tests/studio.js").read_text()))
    p.set_viewport_size({"width":1366,"height":768})
    print(p.evaluate(Path("tests/studio.js").read_text()))
    p.reload()
    print(p.evaluate(Path("tests/stage.js").read_text()))
    p.close()
    if os.getenv("ARCANE_WEBRTC") == "1":
        a, b = client(browser), client(browser, True)
        room(b, "Bia", room(a, "Leo"))
        b.click("#ready")
        a.click("#ready")
        a.click("#start")
        for page in (a,b):
            page.wait_for_function("G?.tn===1")
            assert page.evaluate("G.p[1].hand.every(x=>x==null)&&G.p.every(p=>p.deck.every(x=>x==null))")
        for turn in range(2,5):
            active = a if a.evaluate("G.cur===0") else b
            active.click(".pass")
            for page in (a,b):
                page.wait_for_function(f"G.tn==={turn}")
        # Ranked queue: desktop and mobile must discover each other automatically.
        a.close()
        b.close()
        a, b = client(browser), client(browser, True)
        for page, nick in ((a, "Leo"), (b, "Bia")):
            page.click("#playModes")
            page.click("#online")
            page.click("#ranked")
            page.fill("#nick", nick)
            page.click("#findRank")
        for page in (a, b):
            page.wait_for_function("G?.tn===1 && RUN?.ranked", timeout=90000)
        a.close()
        b.close()
    assert not errors, errors
    browser.close()
