(function () {
  var DEMO = location.search.indexOf("demo") >= 0;
  if (location.search.indexOf("mihon") >= 0) document.body.className = "mihon";
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  function $(id) { return document.getElementById(id); }
  function pd(s) { var a = s.split("-"); return new Date(Number(a[0]), Number(a[1]) - 1, Number(a[2])); }
  function fd(d) { return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + WD[d.getDay()] + "）"; }
  function iso(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd; }
  function wk(d) { var w = d.getDay(); return w === 6 ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2) : w === 0 ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) : d; }
  function days(a, b) { return Math.round((b - a) / 86400000); }
  function box(k, v, s, no) {
    var el = document.createElement("div"); el.className = "big" + (no ? " no" : "");
    el.innerHTML = '<div class="k"></div><div class="v"></div><div class="s"></div>';
    el.querySelector(".k").textContent = k; el.querySelector(".v").textContent = v; el.querySelector(".s").textContent = s;
    $("sum").appendChild(el);
  }
  function li(id, t) { var e = document.createElement("li"); e.textContent = t; $(id).appendChild(e); }

  function make() {
    $("sum").innerHTML = ""; $("docs").innerHTML = ""; $("todo").innerHTML = ""; $("result").hidden = true;
    var nen = Number($("nen").value), kind = $("kind").value, ds = $("day").value, how = $("how").value,
        center = $("center").value, hikae = $("hikae").value;
    if (!ds) { alert("出す予定の日を入れてください"); return false; }
    var day = pd(ds), memo = [], ng = [];
    var kS = new Date(nen + 1, 0, 1), kE = new Date(nen + 5, 11, 31);
    var gS = new Date(nen + 1, 1, 16), gE = wk(new Date(nen + 1, 2, 15));
    var mail = (how === "post" || how === "mado"), nimotsu = (how === "pack" || how === "taku"), soufu = mail || nimotsu;

    // 1. 送り方
    if (nimotsu) {
      box("その送り方で出せる？", "その送り方では送れません",
        "確定申告書は「信書」にあたるため、「郵便物」（第一種郵便物）か「信書便物」として送る必要があります。" +
        (how === "pack" ? "ゆうパック・ゆうメール・ゆうパケットでは信書は送れないと、国税庁が案内しています。" : "荷物扱いで送ることはできないと、国税庁が案内しています。") +
        "封筒に入れて、ポストか郵便局の窓口から出してください。", true);
      ng.push("荷物として送るのはやめて、封書（郵便物）に切り替えてください。");
    } else if (mail) {
      box("その送り方で出せる？", "出せます（郵便物として送る）",
        "封筒に入れた郵便物（第一種郵便物）として送れば大丈夫です。" + (how === "post" ? "ポストに入れたときは、取り集められた日の消印が押されます。" : "窓口で出すと、消印の日付をその場で確かめられます。"), false);
    } else {
      box("その送り方で出せる？", "持っていく（郵送しない）",
        "住所地の税務署の受付に出せます。閉まっている時間は、税務署の時間外収受箱に入れる方法もあります。業務センターに直接持っていくことはできません。", false);
    }

    // 2. 間に合うか
    var hiName = soufu ? "消印の日" : "税務署に届いた日";
    var lim, startD, label;
    if (kind === "kanpu") { startD = kS; lim = kE; label = "還付申告"; }
    else { startD = (kind === "nofu") ? gS : kS; lim = gE; label = (kind === "nofu") ? "確定申告（納める申告）" : "申告"; }
    if (day < startD) {
      box("期限に間に合う？", "まだ早い日です",
        fd(startD) + "から出せます（" + (kind === "nofu" ? "納める申告の期間は2月16日から" : "1月1日から") + "）。" + fd(day) + "は、その前です。", true);
    } else if (day <= lim) {
      var rest = days(day, lim);
      box("期限に間に合う？", nimotsu ? "日付は間に合うが、送り方を変える必要があります" : "間に合います（期限まであと" + rest + "日）",
        (nimotsu ? "封書（郵便物）に替えて出せば、提出日は消印の日になります。" : "提出日になるのは" + hiName + "です。") + label + "の期限は" + fd(lim) + "。" +
        (rest <= 3 && kind !== "kanpu" ? "期限ぎりぎりです。郵便局の窓口で出して、消印の日付をその場で確かめると安心です。" : ""), nimotsu);
    } else {
      box("期限に間に合う？", "期限（" + fd(lim) + "）を過ぎています",
        kind === "kanpu" ? "還付申告は5年目の年末が最後でした。税務署に相談してください。" :
        "過ぎても、できるだけ早く出してください（期限後申告）。納める税金がある人は、無申告加算税などがかかることがあります。" +
        (kind === "unk" ? "戻る申告（還付申告）なら、" + fd(kE) + "まで出せます。" : ""), true);
    }

    // 3. 送り先
    if (how === "jisan") {
      box("どこへ？", "住所地の税務署の受付", "業務センターの対象の税務署でも、持っていく先は税務署です。", false);
    } else if (center === "yes") {
      box("どこへ送る？", "業務センターあて", "対象の税務署に郵送で出すときは、業務センターあてに送ります。所在地は、国税庁の「郵送による提出先となる業務センターの所在地」で確かめてください。", false);
    } else if (center === "no") {
      box("どこへ送る？", "住所地の税務署あて", "住所地を受け持つ税務署（所轄税務署）に送ります。", false);
    } else {
      box("どこへ送る？", "先に、業務センターの対象かを確かめる", "一部の税務署は、郵送の申告書を業務センターでまとめて受け付けています。住所地の税務署が対象なら業務センターあて、対象でなければ税務署あてです。", true);
    }

    // 封筒に入れるもの
    li("docs", "申告書の提出用だけ（控えは入れない）");
    li("docs", "添付する書類（申告書の裏に貼らずに、添付書類台紙などに貼る）");
    li("docs", "マイナンバーを書いたなら、本人確認書類の写し");
    if (hikae === "want") li("docs", "控えの返送用の封筒は入れなくてよい（控えに印は押されなくなっています）");

    // やること
    if (center === "unk" && how !== "jisan") li("todo", "国税庁のページで、住所地の税務署が業務センターの対象かを確かめる");
    li("todo", "申告書の提出用と控えを分け、控えかコピーを自分の手元に残す");
    li("todo", "控えに「" + (soufu ? "郵送" : "持参") + "した日」を書いておく");
    if (nimotsu) li("todo", "封筒に入れ直し、ポストか郵便局の窓口から郵便物として出す");
    if (mail) li("todo", how === "post" ? "期限が近いときは、その日のうちに取り集められるかをポストの表示で見る" : "窓口で、消印の日付を確かめる");
    if (kind !== "kanpu") li("todo", "納める税金がある人は、期限の日までに納める");

    // メモ
    memo.push(nen + "年分の" + (kind === "kanpu" ? "還付申告" : "確定申告"));
    memo.push("出した日：" + fd(day) + "（" + (soufu ? "郵送" : "持参") + "）");
    memo.push("出した先：" + (how === "jisan" ? "〇〇税務署（受付）" : center === "yes" ? "〇〇業務センター" : "〇〇税務署"));
    memo.push("期限：" + fd(lim));
    memo.push("控え：手元にあり（印はなし）");

    // 気をつけること
    if (hikae === "want") ng.push("2025年1月から、控えに受付の印（収受日付印）は押されなくなりました。提出用だけを送り、控えは自分で作って、出した日を書いておきます。");
    if (how === "post") ng.push("ポストは、その日の取り集めが終わったあとに入れると、消印が次の日になることがあります。");
    ng.push("書き忘れや添付書類のもれがないか、封をする前にもう一度見てください。");
    $("memo").textContent = memo.join("\n"); $("ng").textContent = ng.join("\n");
    $("result").hidden = false;
    return true;
  }

  $("make").addEventListener("click", make);
  $("day").value = iso(new Date());
  if (DEMO) {
    $("nen").value = "2026"; $("kind").value = "nofu"; $("day").value = "2027-03-12";
    $("how").value = "post"; $("center").value = "unk"; $("hikae").value = "want";
    make();
  }
})();
