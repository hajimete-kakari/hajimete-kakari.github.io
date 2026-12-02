(function () {
  var DEMO = location.search.indexOf("demo") >= 0;
  if (location.search.indexOf("mihon") >= 0) document.body.className = "mihon";
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  var LIM = { 2024: "2025-03-17", 2025: "2026-03-16", 2026: "2027-03-15" };
  var RATE = { 2025: [2.4, 8.7], 2026: [2.8, 9.1], 2027: [3.2, 9.5] };
  function $(id) { return document.getElementById(id); }
  function pd(s) { var a = s.split("-"); return new Date(Number(a[0]), Number(a[1]) - 1, Number(a[2])); }
  function fd(d) { return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + WD[d.getDay()] + "）"; }
  function iso(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd; }
  function addD(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function addM(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, d.getDate()); }
  function days(a, b) { return Math.round((b - a) / 86400000); }
  function rt(y) { return RATE[y] ? "年" + RATE[y][0] + "％" : "（" + y + "年の割合は国税庁で確かめる）"; }
  function rt2(y) { return RATE[y] ? "年" + RATE[y][1] + "％" : "（" + y + "年の割合は国税庁で確かめる）"; }
  function box(k, v, s, no) {
    var el = document.createElement("div"); el.className = "big" + (no ? " no" : "");
    el.innerHTML = '<div class="k"></div><div class="v"></div><div class="s"></div>';
    el.querySelector(".k").textContent = k; el.querySelector(".v").textContent = v; el.querySelector(".s").textContent = s;
    $("sum").appendChild(el);
  }
  function li(t) { var e = document.createElement("li"); e.textContent = t; $("todo").appendChild(e); }

  function make() {
    $("sum").innerHTML = ""; $("todo").innerHTML = ""; $("result").hidden = true;
    var nen = Number($("nen").value), kind = $("kind").value, ds = $("day").value,
        tsuchi = $("tsuchi").value, paid = $("paid").value, kako = $("kako").value;
    if (!ds) { alert("出す予定の日を入れてください"); return false; }
    var day = pd(ds), lim = pd(LIM[nen]), memo = [], ng = [];
    var kanpuEnd = new Date(nen + 5, 11, 31), one = addM(lim, 1);
    var late = days(lim, day);
    memo.push(nen + "年分の確定申告");
    memo.push("もとの期限：" + fd(lim));
    memo.push("出す予定の日：" + fd(day) + (late > 0 ? "（" + late + "日過ぎ）" : ""));

    // 戻る申告
    if (kind === "kanpu") {
      if (day < new Date(nen + 1, 0, 1)) {
        box("今の扱い", "まだ出せない日です", "還付申告は、" + fd(new Date(nen + 1, 0, 1)) + "から出せます。", true);
      } else if (day <= kanpuEnd) {
        box("今の扱い", "還付申告（5年のあいだは出せる）",
          "税金が戻るだけの申告は、" + fd(kanpuEnd) + "まで出せます。3月の期限を過ぎていても、期限後申告にはなりません。", false);
        box("無申告加算税", "かかりません", "無申告加算税は、納める税金にかかるものです。戻るだけの人には、納める税金がありません。", false);
        box("延滞税", "かかりません", "延滞税も、納める税金が遅れたときにかかるものです。", false);
      } else {
        box("今の扱い", "5年の期限（" + fd(kanpuEnd) + "）を過ぎています", "税務署に相談してください。", true);
      }
      li("戻る見込みが本当に「戻る」かを、作成コーナーなどで入力して確かめる（計算すると納める側になることもあります）");
      li("戻るとわかったら、5年のうちの、早めの日に出す");
      memo.push("区分：還付申告（加算税・延滞税なし）");
      ng.push("計算してみて納める税金が出たら、ふつうの確定申告です。その場合は「納める見込み」でもう一度確かめてください。");
      $("memo").textContent = memo.join("\n"); $("ng").textContent = ng.join("\n");
      $("result").hidden = false;
      return true;
    }

    if (late <= 0) {
      box("今の扱い", "まだ期限内です（あと" + (-late) + "日）",
        "期限の" + fd(lim) + "までに出して、納める税金も同じ日までに納めれば、加算税も延滞税もかかりません。", false);
      li("期限の日までに出す");
      li("納める税金は、期限の日までに納める");
      memo.push("区分：期限内");
      ng.push("期限の日がぎりぎりのときは、e-Taxか窓口での提出にすると、出した日がはっきりします。");
      $("memo").textContent = memo.join("\n"); $("ng").textContent = ng.join("\n");
      $("result").hidden = false;
      return true;
    }

    box("今の扱い", "期限後申告（" + late + "日過ぎ）",
      "期限を過ぎてから出す申告は「期限後申告」になります。気づいたら、できるだけ早く出します。" +
      (kind === "unk" ? "なお、計算して税金が戻るだけなら、還付申告として5年のあいだ出せて、加算税・延滞税はかかりません。" : ""), true);

    // 無申告加算税
    var kubun;
    if (tsuchi === "none") {
      var inOne = day <= one, ok = inOne && paid === "yes";
      if (ok && kako === "none") {
        kubun = "かからない見込み";
        box("無申告加算税", "かからない見込み（1か月以内の特例）",
          "期限から1か月以内（" + fd(one) + "まで）に自分から出し、納める税金を期限の日までに全部払っていて、前の5年に加算税などを受けていないので、「期限内に出す気があった」としてかからない条件にあたりそうです。", false);
      } else if (ok && kako === "unk") {
        kubun = "かからない見込み（前の5年を確かめる）";
        box("無申告加算税", "かからない見込み。ただし前の5年を確かめる",
          "1か月以内・期限の日までに全部払った、の2つは満たしています。前の5年のあいだに加算税などを受けていたり、この特例を使っていたりすると、あたりません。", true);
      } else {
        kubun = "5％";
        var why = [];
        if (!inOne) why.push("期限から1か月（" + fd(one) + "）を過ぎている");
        if (paid !== "yes") why.push("納める税金を期限の日までに全部払っていない");
        if (kako === "ari") why.push("前の5年に加算税などを受けている");
        box("無申告加算税", "納める税金の5％",
          "税務署から調査の通知が来る前に、自分から出すので5％の区分です。" + (why.length ? "1か月以内の特例にあたらない理由：" + why.join("・") + "。" : ""), true);
      }
    } else if (tsuchi === "tsuchi") {
      kubun = "10％（50万円を超える部分15％・300万円を超える部分25％）";
      box("無申告加算税", "50万円までの部分は10％",
        "調査の通知のあと、調査で決められると予想する前に出すと、この区分です。納める税金が50万円を超える部分は15％、300万円を超える部分は25％です（2023年分以降）。" +
        (kako !== "none" ? "前年分・前々年分に無申告加算税などを受けていると、10％が上乗せされることがあります。" : ""), true);
    } else {
      kubun = "15％（50万円を超える部分20％・300万円を超える部分30％）";
      box("無申告加算税", "50万円までの部分は15％",
        "調査を受けたあとに出したときや、税務署から税額を決められたときは、この区分です。50万円を超える部分は20％、300万円を超える部分は30％です（2023年分以降）。" +
        (kako !== "none" ? "前の5年や前年分・前々年分に加算税などを受けていると、10％が上乗せされることがあります。" : ""), true);
    }
    memo.push("無申告加算税：" + kubun);

    // 延滞税
    if (paid === "yes") {
      box("延滞税", "かからない見込み", "納める税金を期限の日までに全部払っているので、遅れた日数がありません（あとで額が増えたときは別です）。", false);
      memo.push("延滞税：なし（期限までに払った）");
    } else {
      var st = addD(lim, 1), n = days(lim, day), y1 = st.getFullYear(), y2 = day.getFullYear();
      var r = rt(y1) + (y2 !== y1 ? "（" + y2 + "年の分は" + rt(y2) + "）" : "");
      var two = addM(day, 2);
      box("延滞税", "出した日に納めれば、" + n + "日分・" + r,
        "数えるのは、期限の翌日の" + fd(st) + "から、納める日までの日数です。期限後申告の納期限は、出した日です。出した日から2か月（" + fd(two) + "）を過ぎて納めると、そこから先は" + rt2(two.getFullYear()) + "に上がります。延滞税は本税だけにかかり、加算税にはかかりません。", true);
      memo.push("延滞税：" + fd(st) + "から納める日まで（" + r + "）");
    }

    // やること
    li("作成コーナーやe-Tax、郵送、持参のどれかで、期限後申告として出す（書き方はふつうの確定申告と同じ）");
    if (paid === "yes") {
      li("期限の日までに払ったことがわかるもの（領収証書や振込の記録）を手元に残す");
      li("申告して、払った額より税金が多くなったら、足りない分を出した日に納める");
    } else {
      li("納める税金は、出した日に納める");
    }
    if (kubun.indexOf("かからない") !== 0) li("あとで届く無申告加算税の通知を待ち、書かれた期限までに納める");
    if (kako === "unk") li("前の5年に加算税を受けたかは、届いた通知の控えや税務署で確かめる");

    if (tsuchi === "none" && day <= one && paid !== "yes") ng.push("1か月以内に出しても、もとの期限の日までに税金を全部払っていないと、加算税がかからない特例にはあたりません。");
    ng.push("加算税・延滞税の額や、特例にあたるかを決めるのは税務署です。このページの区分は目安です。");
    ng.push("出すのが遅れるほど、延滞税の日数がふえます。書類が全部そろわなくても、まず出せる形で出すことを考えます。");
    if (tsuchi !== "none") ng.push("税務署から連絡が来ているときは、その連絡先に相談しながら進めます。");
    $("memo").textContent = memo.join("\n"); $("ng").textContent = ng.join("\n");
    $("result").hidden = false;
    return true;
  }

  $("make").addEventListener("click", make);
  $("day").value = iso(new Date());
  if (DEMO) {
    $("nen").value = "2026"; $("kind").value = "nofu"; $("day").value = "2027-04-02";
    $("tsuchi").value = "none"; $("paid").value = "no"; $("kako").value = "none";
    make();
  }
})();
