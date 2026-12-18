package id.batanggaring.belanja;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

// Belanja BG: menampilkan halaman catatan belanja (GitHub Pages) di WebView milik aplikasi.
// Halaman selalu diambil langsung dari internet, jadi perubahan di belanja/index.html langsung ikut.
// Tautan WhatsApp (wa.me) dan tautan luar dibuka di aplikasinya masing-masing.
public class MainActivity extends Activity {
    WebView web;
    String siteUrl;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        siteUrl = getString(R.string.site_url);
        getWindow().setStatusBarColor(getResources().getColor(R.color.brand));
        getWindow().setNavigationBarColor(getResources().getColor(R.color.brand));
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#F8F3F1"));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setSupportMultipleWindows(true);
        // tanpa internet: pakai salinan halaman yang terakhir dibuka (catatan tetap bisa ditulis & antre)
        s.setCacheMode(online() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
        s.setUserAgentString(s.getUserAgentString() + " BatangGaringBelanja/" + version());

        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());

        if (webViewMajor() < MIN_WEBVIEW) showUpdateWebView();
        else if (saved != null) web.restoreState(saved);
        else web.loadUrl(siteUrl);
    }

    // Halaman belanja memakai JavaScript modern (?. dan ??) yang baru ada di Chrome/WebView 80.
    // HP lama yang WebView-nya belum diperbarui akan menampilkan layar kosong, jadi beri petunjuk.
    static final int MIN_WEBVIEW = 80;

    int webViewMajor() {
        try {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("Chrome/(\\d+)")
                    .matcher(WebSettings.getDefaultUserAgent(this));
            return m.find() ? Integer.parseInt(m.group(1)) : 999;
        } catch (Exception e) {
            return 999;
        }
    }

    void showUpdateWebView() {
        String play = "https://play.google.com/store/apps/details?id=com.google.android.webview";
        web.loadDataWithBaseURL(null, "<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'>"
                + "<body style='font-family:sans-serif;background:#f8f3f1;color:#2b1a1c;display:grid;place-items:center;height:90vh;text-align:center;padding:0 16px'>"
                + "<div><h2>Perbarui Android System WebView</h2><p>HP ini memakai WebView versi " + webViewMajor()
                + ", terlalu lama untuk catatan belanja (perlu versi " + MIN_WEBVIEW + " ke atas).<br>Perbarui <b>Android System WebView</b> dan <b>Chrome</b> di Play Store, lalu buka aplikasi ini lagi.</p>"
                + "<a style='display:inline-block;font-size:18px;padding:12px 24px;border-radius:12px;background:#7b1e2b;color:#fff;text-decoration:none' href='"
                + play + "'>Buka Play Store</a></div>", "text/html", "utf-8", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null && webViewMajor() < MIN_WEBVIEW) return;
        if (web != null) web.getSettings().setCacheMode(online() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }

    boolean online() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return true;
        NetworkInfo n = cm.getActiveNetworkInfo();
        return n != null && n.isConnected();
    }

    String version() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (Exception e) {
            return "0";
        }
    }

    boolean isOwnPage(Uri u) {
        Uri site = Uri.parse(siteUrl);
        return "https".equals(u.getScheme()) && site.getHost().equals(u.getHost())
                && u.getPath() != null && u.getPath().startsWith(site.getPath());
    }

    // halaman memanggil window.open lalu (kalau hasilnya kosong) location.href ke alamat yang sama:
    // cegah WhatsApp terbuka dua kali
    String lastExt;
    long lastExtAt;

    void openExternal(String url) {
        long now = System.currentTimeMillis();
        if (url.equals(lastExt) && now - lastExtAt < 2000) return;
        lastExt = url;
        lastExtAt = now;
        try {
            Intent i = url.startsWith("intent:") ? Intent.parseUri(url, Intent.URI_INTENT_SCHEME)
                    : new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this, "Tidak ada aplikasi untuk membuka tautan ini", Toast.LENGTH_SHORT).show();
        }
    }

    class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (isOwnPage(r.getUrl())) return false;
            openExternal(r.getUrl().toString());
            return true;
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame()) return;
            v.loadDataWithBaseURL(null, "<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'>"
                    + "<body style='font-family:sans-serif;background:#f8f3f1;color:#2b1a1c;display:grid;place-items:center;height:90vh;text-align:center'>"
                    + "<div><h2>Catatan belanja belum bisa dibuka</h2><p>Sambungkan HP ke internet untuk pembukaan pertama.</p>"
                    + "<button style='font-size:18px;padding:12px 24px;border:0;border-radius:12px;background:#7b1e2b;color:#fff' onclick=\"location.href='"
                    + siteUrl + "'\">Coba lagi</button></div>", "text/html", "utf-8", null);
        }
    }

    class Chrome extends WebChromeClient {
        // window.open (wa.me untuk kirim catatan ke WhatsApp): tangkap alamatnya lalu buka di aplikasi luar
        @Override
        public boolean onCreateWindow(WebView view, boolean dialog, boolean gesture, Message msg) {
            WebView tmp = new WebView(MainActivity.this);
            tmp.setWebViewClient(new WebViewClient() {
                boolean done;

                void take(WebView w, String url) {
                    if (done || url == null || url.startsWith("about:")) return;
                    done = true;
                    Uri u = Uri.parse(url);
                    if (isOwnPage(u)) web.loadUrl(url);
                    else openExternal(url);
                    w.stopLoading();
                    w.post(w::destroy);
                }

                @Override
                public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                    take(w, r.getUrl().toString());
                    return true;
                }

                @Override
                public void onPageStarted(WebView w, String url, android.graphics.Bitmap icon) {
                    take(w, url);
                }
            });
            ((WebView.WebViewTransport) msg.obj).setWebView(tmp);
            msg.sendToTarget();
            return true;
        }
    }
}
