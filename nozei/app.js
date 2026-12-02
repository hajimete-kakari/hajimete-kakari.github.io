(function () {
  var DEMO = location.search.indexOf("demo") >= 0;
  if (location.search.indexOf("mihon") >= 0) document.body.className = "mihon";
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  function $(id) { return document.getElementById(id); }
  function fd(d) { return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + WD[d.getDay()] + "）"; }
  function wk(d) { var w = d.getDay(); return w === 6 ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2) : w === 0 ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) : d; }
  function yen(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "円"; }
  function box(k, v, s, no) {
    var el = document.createElement("div"); el.className = "big" + (no ? " no" : "");
    el.innerHTML = '<div class="k"></div><div class="v"></div><div class="s"></div>';
    el.querySelector(".k").textContent = k; el.querySelector(".v").textContent = v; el.querySelector(".s").textContent = s;
    $("sum").appendChild(el);
  }
  function li(id, t) { var e = document.createElement("li"); e.textContent = t; $(id).appendChild(e); }
  function num(s) {
    s = String(s || "").replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[,，円\s]/g, "");
    return /^\d+$/.test(s) ? Number(s) : NaN;
  }
  // 国税庁が発表済みの振替日（所得税等の確定申告分）
  var FURIBI = { 2025: new Date(2026, 3, 23) };

  function make() {
    $("sum").innerHTML = ""; $("ways").innerHTML = ""; $("todo").innerHTML = ""; $("result").hidden = true;
    var nen = Number($("nen").value), raw = num($("zei").value), dasu = $("dasu").value,
        furi = $("furi").value, kibo = $("kibo").value;
    if (!(raw > 0)) { alert("納める税金を、数字で入れてください（0円や還付のときは、払う手続きはありません）"); return false; }
    var zei = Math.floor(raw / 100) * 100, ng = [], memo = [];
    if (zei <= 0) { alert("納める税金は100円未満を切り捨てた額です。100円以上の額を入れてください"); return false; }
    if (zei !== raw) ng.push("申告書の「納める税金」は100円未満を切り捨てた額です。" + yen(zei) + "で見ています。申告書の額を確かめてください。");
    var late = dasu === "late";
    var lim = wk(new Date(nen + 1, 2, 15)), eLim = wk(new Date(nen + 1, 4, 31));
    var B = Math.floor(zei * 0.5 / 1000) * 1000, C = zei - B;
    var small = zei <= 300000, card = zei < 10000000;
    var fb = FURIBI[nen];
    var fbText = fb ? fd(fb) : "国税庁が発表する振替日（2025年分は2026年4月23日でした）";
    var today = new Date();
    var rush = today >= new Date(nen + 1, 1, 1) && today <= lim;

    // 1. 期限
    if (!late) {
      box("いつまでに払う？", fd(lim) + "まで",
        "申告の期限と同じ日です。申告書を出したあと、税務署から納付書や通知は届かないので、自分で払います。" +
        (kibo === "auto" ? "振替納税なら、払うのは振替日の引き落としです。" : ""), false);
    } else {
      box("いつまでに払う？", "期限（" + fd(lim) + "）は過ぎています",
        "申告書を出して、できるだけ早く払ってください。期限の翌日から払う日までの延滞税が、税金と一緒にかかります。期限を過ぎて出した申告には、振替納税は使えません。", true);
    }

    // 2. おすすめの払い方
    if (kibo === "auto") {
      if (late) {
        box("引き落としにするなら", "振替納税は使えません",
          "口座から払いたいときは、e-Taxのダイレクト納付（初めてなら届出が要ります）か、ネットバンキングを使ってください。", true);
      } else if (furi === "same") {
        box("引き落としにするなら", "振替納税（手続き済み）",
          "前に出した口座から、" + fbText + "に引き落とされます。前日までに残高を確かめてください。引き落とせないと、期限の翌日からの延滞税がかかります。", false);
      } else if (furi === "moved") {
        box("引き落としにするなら", "振替納税（引っ越した人は手続きをもう一度）",
          "税務署が変わったときは、新しい税務署に依頼書を出し直すか、申告書の第一表の「振替継続希望」の欄に○を書いて出します。引き落としは" + fbText + "です。", false);
      } else {
        box("引き落としにするなら", "振替納税（" + fd(lim) + "までに依頼書）",
          "期限までに「預貯金口座振替依頼書」をe-Taxか紙で出せば、" + fbText + "に引き落とされます。紙は税務署か金融機関へ。本人の名前の口座だけで、ネット銀行など一部では使えません。", false);
      }
    } else if (kibo === "now") {
      if (small) {
        box("自分で払うなら", "スマホアプリ・コンビニ・カード・ネットバンキングなど",
          yen(zei) + "は30万円以下なので、スマホ決済アプリやコンビニ（QRコード）も使えます。" + (late ? "" : fd(lim) + "までに払ってください。"), false);
      } else {
        box("自分で払うなら", "ネットバンキング・カード・窓口など",
          yen(zei) + "は30万円を超えるので、スマホ決済アプリとコンビニでは払えません。" + (late ? "" : fd(lim) + "までに払ってください。"), false);
      }
    } else {
      if (late) {
        box("後にのばすなら（延納）", "延納が使えるか、税務署に確かめる",
          "延納は、期限までの申告で、半分以上を期限までに払うことが前提の仕組みです。期限を過ぎた人は、税務署に相談してください。一度に払えないときの猶予の制度もあります。", true);
      } else if (B <= 0) {
        box("後にのばすなら（延納）", "のばせる額がありません",
          "のばせるのは半分以下で、千円未満は切り捨てです。" + yen(zei) + "だと0円になるので、全額を" + fd(lim) + "までに払います。", true);
      } else {
        box("後にのばすなら（延納）", "先に" + yen(C) + "、残り" + yen(B),
          fd(lim) + "までに" + yen(C) + "を払えば（振替納税なら振替日に引き落とし）、残りの" + yen(B) + "は" + fd(eLim) + "までのばせます。のばした分には利子税がかかります。申告書の第一表の「延納の届出」の欄に書きます。", false);
      }
    }
    if (!late && kibo !== "enno" && B > 0) {
      box("半分を後にのばすなら（延納）", "先に" + yen(C) + "、残り" + yen(B) + "は" + fd(eLim) + "まで",
        "全額を用意するのが苦しいときの仕組みです。のばした分には利子税がかかります。", false);
    }

    // 3. 使える払い方
    if (late) li("ways", "× 振替納税：期限を過ぎて出した申告には使えません");
    else if (furi === "same") li("ways", "○ 振替納税：手続き済み。振替日に引き落とし");
    else if (furi === "moved") li("ways", "△ 振替納税：依頼書の出し直しか、第一表の「振替継続希望」に○");
    else li("ways", "△ 振替納税：" + fd(lim) + "までに依頼書を出せば使えます");
    li("ways", "△ ダイレクト納付（e-Taxで口座から）：初めては届出が要ります。紙で届け出ると使えるまで1か月ほど" + (rush && !late ? "。今からだと間に合わないことがあります" : ""));
    li("ways", "○ ネットバンキング・ATM");
    li("ways", card ? "○ クレジットカード：税金とは別に決済手数料がかかります" : "× クレジットカード：払えるのは1,000万円未満までです");
    li("ways", small ? "○ スマホアプリ（○○Payなど）：e-Taxで申告を送ったあとなどに使えます" : "× スマホアプリ：30万円を超えるので使えません");
    li("ways", small ? "○ コンビニ：国税庁のページでQRコードを自分で作って、現金で" : "× コンビニ：30万円を超えるので使えません");
    li("ways", "○ 金融機関・税務署の窓口で現金：納付書は窓口にあります（家には届きません）");

    // 4. やること
    if (late) {
      li("todo", "申告書をすぐ出す");
      li("todo", "税金と延滞税を払う（延滞税の額は、税務署や国税庁の案内で確かめる）");
    } else {
      if (kibo === "enno" && B > 0) {
        li("todo", "申告書の第一表「延納の届出」に、申告期限までに納付する金額 " + yen(C) + "、延納届出額 " + yen(B) + "と書く");
      }
      li("todo", "申告書を" + fd(lim) + "までに出す");
      if (kibo === "auto") {
        if (furi === "no") li("todo", "同じく" + fd(lim) + "までに、振替依頼書を出す（紙なら通帳の印鑑を押す）");
        if (furi === "moved") li("todo", "第一表の「振替継続希望」に○を書くか、新しい税務署に依頼書を出す");
        li("todo", (fb ? "振替日の" + fd(fb) : "国税庁が発表する振替日") + "の前日までに、口座の残高を確かめる");
      } else if (kibo === "now") {
        li("todo", "払い方を選んで、" + fd(lim) + "までに" + yen(zei) + "を払う");
      } else if (B > 0) {
        li("todo", fd(lim) + "までに" + yen(C) + "を払う（振替納税なら振替日に引き落とし）");
        li("todo", fd(eLim) + "までに残りの" + yen(B) + "を払う");
      } else {
        li("todo", fd(lim) + "までに" + yen(zei) + "を払う");
      }
    }
    if (kibo === "enno") li("todo", "それでも払えないときは、早めに税務署に相談する（猶予の制度があります）");

    // メモ
    memo.push(nen + "年分の確定申告");
    memo.push("納める税金：" + yen(zei));
    memo.push("払う期限：" + fd(lim) + (late ? "（過ぎている）" : ""));
    if (kibo === "auto" && !late) memo.push("振替日：" + (fb ? fd(fb) : "国税庁の発表を見る"));
    if (kibo === "enno" && !late && B > 0) {
      memo.push("先に払う：" + yen(C));
      memo.push("延納：" + yen(B));
      memo.push("延納の期限：" + fd(eLim));
    }
    $("memo").textContent = memo.join("\n");

    // 気をつけること
    if (!late) ng.push("払うのが期限より遅れると、期限の翌日から延滞税がかかります。振替納税で残高が足りなかったときも同じです。");
    if (!small) ng.push("30万円を超えると、コンビニとスマホアプリは使えません。");
    if (kibo === "enno" && !late && B > 0) ng.push("延納の残りの払い方（振替納税の人の引き落としなど）は、税務署に確かめてください。");
    ng.push("ここで出す日付と額は目安です。税金の額や払い方の扱いを決めるのは税務署です。");
    $("ng").textContent = ng.join("\n");

    $("result").hidden = false;
    return true;
  }

  $("make").addEventListener("click", function () { if (make() && !DEMO) $("result").scrollIntoView({ behavior: "smooth" }); });
  if (DEMO) {
    $("zei").value = "186300"; $("dasu").value = "etax"; $("furi").value = "no"; $("kibo").value = "enno";
    make();
  }
})();
