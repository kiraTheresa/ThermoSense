import AppKit
import WebKit
let root=URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let app=NSApplication.shared
app.setActivationPolicy(.prohibited)
func stop(_ msg:String) -> Never {print(msg);exit(1)}
final class Preview:NSObject,WKNavigationDelegate{
 var web:WKWebView!
 let filming=CommandLine.arguments.contains("--film")
 var sizes=CommandLine.arguments.contains("--film") ? [390]:[390,1280,320,820]
 var width=0
 func start(){
 guard !sizes.isEmpty else{print("WebKit: all checks passed");exit(0)}
 width=sizes.removeFirst()
 let conf=WKWebViewConfiguration()
 conf.websiteDataStore = .nonPersistent()
 web=WKWebView(frame:NSRect(x:0,y:0,width:width,height:width>800 ? 850:844),configuration:conf)
 web.navigationDelegate=self
 web.loadFileURL(root.appendingPathComponent("知温.html"),allowingReadAccessTo:root)
 }
 func eval(_ script:String,_ next:@escaping()->Void){
 web.evaluateJavaScript(script){val,error in
 if let e=error{stop(e.localizedDescription+" "+String(describing:e))}
 if let result=val as? String {print(result)}
 next()
 }}
 func snap(_ name:String,_ next:@escaping()->Void){
 if width != 390 && width != 1280 {next();return}
 DispatchQueue.main.asyncAfter(deadline:.now()+0.42){
 self.web.evaluateJavaScript("document.documentElement.scrollHeight"){val,_ in
 let height=val as! Int
 self.web.setFrameSize(NSSize(width:self.width,height:height))
 let cfg=WKSnapshotConfiguration()
 cfg.snapshotWidth=NSNumber(value:self.width*(self.width==390 ? 3: 2))
 cfg.afterScreenUpdates=true
 self.web.takeSnapshot(with:cfg){im,err in
 guard let data=im?.tiffRepresentation,let png=NSBitmapImageRep(data:data)?.representation(using:.png,properties:[:]) else{stop(String(describing:err))}
 self.web.setFrameSize(NSSize(width:self.width,height:self.width>800 ? 850:844))
 try! png.write(to:root.appendingPathComponent("assets/"+name+".png"))
 next()
 }
 }
 }
 }
 func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!){
 let code=try! String(contentsOf:root.appendingPathComponent("tests/browser.js"),encoding:.utf8)
 eval(code){if self.filming {self.capture(0)} else {self.run(0)}}
 }
 func capture(_ i:Int){
 if i>42 {exit(0)}
 let js=i==0 ? "click('pin'); click('more')" : (i==1 ? "click('outdoor'); adjust('h',0);click('pin')" : "adjust('h',Math.round(100*\(i-2)/40))")
 eval(js){self.snap(i==0 ? "layers" : "rh"+String(i-2)){self.capture(i+1)}}
 }
 func run(_ i:Int){
 eval("testStep(\(i))"){[self] in
 let names=["mobile","coldroom","clothing","outdoor","dry","compare","wind","hot","comfort"]
 if i==names.count {print("OK",width);start();return}
 if width==390 || (width==1280 && i==0){
 snap(width==390 ? names[i]:"desktop"){self.run(i+1)}
 }else{run(i+1)}
 }
 }
}
let demo=Preview()
demo.start()
DispatchQueue.main.asyncAfter(deadline:.now()+90){stop("timeout")}
app.run()
