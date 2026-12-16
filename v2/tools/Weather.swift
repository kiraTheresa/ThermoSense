import AppKit
import WebKit
let root=URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let app=NSApplication.shared
app.setActivationPolicy(.prohibited)
final class Check:NSObject,WKNavigationDelegate{
 let web=WKWebView(frame:NSRect(x:0,y:0,width:390,height:844),configuration:WKWebViewConfiguration())
 func go(){web.navigationDelegate=self;web.loadFileURL(root.appendingPathComponent("v2/知温·杭州.html"),allowingReadAccessTo:root)}
 func webView(_ w:WKWebView,didFinish nav:WKNavigation!){
 w.evaluateJavaScript("document.querySelector('[data-key=scene][data-i=\"2\"]').click();document.querySelector('[data-key=refresh]').click()"){_,e in
 if let x=e{print(x);exit(1)}
 self.poll()
 }
 }
 func poll(){
 web.evaluateJavaScript("st.loading?'':document.querySelector('.forecast').innerText"){s,e in
 if let value=s as? String,!value.isEmpty{print(value);exit(value.contains("近期天气") ? 0:1)}
 DispatchQueue.main.asyncAfter(deadline:.now()+0.3){self.poll()}
 }
 }
}
let c=Check()
c.go()
DispatchQueue.main.asyncAfter(deadline:.now()+18){exit(1)}
app.run()
