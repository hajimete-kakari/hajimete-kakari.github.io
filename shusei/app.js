(function () {
  var DEMO = location.search.indexOf("demo") >= 0;
  if (location.search.indexOf("mihon") >= 0) document.body.className = "mihon";
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  var LIM = { 2023: "2024-03-15", 2024: "2025-03-17", 2025: "2026-03-16", 2026: "2027-03-15" };
  var RATE = { 2024: [2.4, 8.7], 2025: [2.4, 8.7], 2026: [2.8, 9.1], 2027: [3.2, 9.5] };
  function $(id) { return document.getElementById(id); }
  function pd(s) { var a = s.split("-"); return new Date(Number(a[0]), Number(a[1]) - 1, Number(a[2])); }
  function fd(d) { return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + WD[d.getDay()] + "）"; }
  function iso(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd; }
  function addD(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function addM(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, d.getDate()); }
  function addY(d, n) { return new Date(d.getFullYear() + n, d.getMonth(), d.getDate()); }
  function rt(y) { return RATE[y] ? "年" + RATE[y][0] + "％" : "（" + y + "年の割合は国税庁で確かめる）"; }
  function rt2(y) { return RATE[y] ? "年" + RATE[y][1] + "％" : "（" + y + "年の割合は国税庁で確かめる）"; }
  function box(k, v, s, no) {
    var el = document.createElement("div"); el.className = "big" + (no ? " no" : "");
    el.innerHTML = '<div class="k"></div><div class="v"></div><div class="s"></div>';
    el.querySelector(".k").textContent = k; el.querySelector(".v").textContent = v; el.querySelector(".s").textContent = s;
    $("sum").appendChild(el);
  }
  function li(t) { var e = document.createElement("li"); e.textContent = t; $("todo").appendChild(e); }
  function sel(id) { var s = $(id); return s.options[s.selectedIndex].text; }
  var PREP = {
    kyuyo: "書き忘れた会社の源泉徴収票を用意し、給料の欄に足して入れ直す",
    fuku: "書き忘れた収入の入金の記録や、経費がわかるものを用意して入れ直す",
    kojo: "入れすぎた控除を外して入れ直す（家族の所得がいくらだったかを先に確かめる）",
    keisan: "控えと、もとの書類（源泉徴収票など）を並べて、どの欄が違うかを確かめて入れ直す",
    other: "控えともとの書類を並べて、どこが違うかを書き出してから入れ直す"
  };
  var KAIGYO = "住民税や国民健康保険の保険料は、所得の額で決まる部分があります。所得が変わるときは、市区町村にも確かめます。";

  function make() {
    $("sum").innerHTML = ""; $("todo").innerHTML = ""; $("result").hidden = true;
    var nen = Number($("nen").value), kata = $("kata").value, ms = $("mday").value, ds = $("day").value,
        naiyo = $("naiyo").value, dir = $("dir").value, tsuchi = $("tsuchi").value;
    if (!ms || !ds) { alert("もとの申告を出した日と、直した申告書を出す予定の日を入れてください"); return false; }
    var mday = pd(ms), day = pd(ds), lim = pd(LIM[nen]), memo = [], ng = [];
    if (mday < new Date(nen + 1, 0, 1)) { alert("もとの申告を出した日が、" + (nen + 1) + "年1月1日より前になっています。年か日付を確かめてください"); return false; }
    if (day < mday) { alert("直す日が、もとの申告を出した日より前になっています。日付を確かめてください"); return false; }
    if (kata === "late" && mday <= lim) { alert("期限後申告を選びましたが、出した日が期限（" + fd(lim) + "）の前です。どちらかを確かめてください"); return false; }
    if (kata === "in" && mday > lim) { alert("期限までに出したを選びましたが、出した日が期限（" + fd(lim) + "）より後です。どちらかを確かめてください"); return false; }
    var kanpu = (kata === "kw" || kata === "kd");
    memo.push(nen + "年分の確定申告（もとの期限：" + fd(lim) + "）");
    memo.push("もとの申告：" + sel("kata") + "・" + fd(mday) + "に提出");
    memo.push("間違い：" + sel("naiyo"));

    if (dir === "down") {
      box("今の扱い", "修正申告ではなく「更正の請求」の側です",
        "納める税金が多すぎた・戻る税金が少なすぎたときは、更正の請求という手続になります。期限は原則として、もとの申告の期限から5年以内です。" +
        (day <= lim && kata !== "kd" ? "まだ期限（" + fd(lim) + "）の前なので、正しい申告書を期限までに出し直す方法もあります。" : ""), false);
      li("作成コーナーの「更正の請求書・修正申告書作成コーナー」で入れ直し、本当に税金が減るかを見る");
      li("減るとわかったら、更正の請求書を出す（e-Taxか、印刷して郵送など）");
      memo.push("区分：更正の請求（加算税・延滞税の話ではない）");
      ng.push("税務署が中身を見て、認めたときに税金が戻ります。所得や控除が変わっても、最後の税額が変わらないときは、更正の請求はできないとされています。");
      return done(memo, ng);
    }
    if (dir === "same") {
      box("今の扱い", "最後の税額が変わらないなら、更正の請求はできません",
        "国税庁の案内では、所得や控除が変わっても、最終的な税額に変わりがないときは、更正の請求はできないとされています。直す手続がいるかどうかは、税務署に確かめます。", false);
      li("作成コーナーで入れ直して、税額が本当に変わらないかを見る（納める額・戻る額の両方）");
      li("変わらなければ、控えに直したメモを残す。気になるときは、税務署に「税額は変わらないが、直す手続はいるか」を聞く");
      memo.push("区分：税額が変わらない（税務署に確かめる）");
      ng.push(KAIGYO);
      return done(memo, ng);
    }

    if (day <= lim && kata !== "kd") {
      box("今の扱い", "期限の前なので、出し直しができます",
        "期限（" + fd(lim) + "）までに同じ人から申告書が2枚以上出たときは、最後に出したものがその人の申告書として扱われます。期限までに、正しく作った申告書をもう一度出します。", false);
      box("加算税・延滞税", "期限までに出し直して納めれば、かからない見込み",
        "納める税金も、期限の日までに納めます。", false);
      if (kata === "kw") ng.push("先に出したのが税金が戻る申告で、還付の処理がもう済んでいると、この扱いができないことがあります。税務署に相談しながら進めます。");
      li(PREP[naiyo]);
      li("期限（" + fd(lim) + "）までに、正しい申告書をもう一度出す");
      li("納める税金は、期限の日までに納める");
      memo.push("区分：期限内の出し直し");
      ng.push("期限の日を過ぎると、修正申告になります。ぎりぎりのときは、e-Taxか窓口で出すと、出した日がはっきりします。");
      return done(memo, ng);
    }

    if (day <= lim && kata === "kd") {
      box("今の扱い", "まず税務署に相談します",
        "期限（" + fd(lim) + "）の前なら、ふつうは正しい申告書を出し直せば、最後に出したものが申告書として扱われます。ただ、先に出したのが税金の戻る申告で、還付がもう済んでいるときは、この扱いができないことがあると案内されています。出し直しか修正申告かを、税務署に確かめます。", true);
      li(PREP[naiyo]);
      li("税務署に「還付を受けた申告に間違いがあった。期限前だが、出し直しか修正申告か」を聞く");
      li("言われた形で出し、多く戻った分を納める");
      memo.push("区分：期限前・還付済み（税務署に相談）");
      ng.push("早いほど延滞税などの心配が小さくなります。期限の前のうちに相談します。");
      ng.push(KAIGYO);
      return done(memo, ng);
    }

    box("今の扱い", "修正申告（できるだけ早く）",
      "納める税金が少なすぎた・戻る税金が多すぎたときは、修正申告で直します。国税庁の案内では、間違いがわかったら、できるだけ早く出すことになっています。" +
      (dir === "unk" ? "まだ増えるか減るかわからないときは、先に入れ直して確かめます（減るなら更正の請求の側です）。" : ""), true);

    var kubun;
    if (kata === "late") {
      kubun = "無申告加算税がかかる場合がある（税務署で確かめる）";
      box("加算税", "無申告加算税がかかる場合があります",
        "もとの申告が期限後申告だったときは、無申告加算税がかかる場合があると案内されています。どの割合になるかは、税務署で確かめます。", true);
    } else if (tsuchi === "none") {
      kubun = "過少申告加算税なし";
      box("過少申告加算税", "かからない見込み",
        "税務署から調査の通知が来る前に、自分から修正申告をしたときは、過少申告加算税はかからないとされています。", false);
    } else if (tsuchi === "tsuchi") {
      kubun = "5％（超える部分10％）";
      box("過少申告加算税", "新たに納める税金の5％",
        "調査の通知のあと、調査で直されると予想する前に修正申告をしたときの区分です。新たに納める税金が、もとの申告の納税額と50万円のどちらか多いほうを超えるときは、超えた部分は10％です。", true);
    } else {
      kubun = "10％（超える部分15％）";
      box("過少申告加算税", "新たに納める税金の10％",
        "調査を受けたあとに修正申告をしたときや、税務署から税額を直された（更正）ときの区分です。新たに納める税金が、もとの申告の納税額と50万円のどちらか多いほうを超えるときは、超えた部分は15％です。", true);
    }
    memo.push("加算税：" + kubun);

    box("納める期限", fd(day) + "（修正申告書を出す日）",
      "修正申告で新たに納める税金は、修正申告書を出す日が納める期限です。その日に納めます。" +
      (kata === "kd" ? "もう振り込まれた還付金のうち、多かった分を納めることになります。" : ""), true);
    memo.push("納める期限：" + fd(day) + "（出す日）");

    if (kanpu) {
      box("延滞税", "数えはじめは税務署で確かめる",
        "もとが税金の戻る申告だったときの延滞税の数え方は、このページでは出していません。修正申告で納める税金があるときは、延滞税もいっしょに納めると案内されています。いつから数えるかを、税務署に確かめます。", true);
      memo.push("延滞税：数えはじめを税務署で確かめる");
    } else {
      var st = addD(lim, 1), base = (kata === "late" ? mday : lim), y1d = addY(base, 1);
      var two = addM(day, 2), tok = day > y1d, txt;
      txt = "数えはじめは、もとの期限の翌日の" + fd(st) + "です（" + st.getFullYear() + "年は" + rt(st.getFullYear()) + "）。";
      if (tok) {
        txt += (kata === "late" ? "期限後申告を出してから" : "もとの期限から") + "1年を過ぎて修正申告をするので、" + fd(addD(y1d, 1)) + "から修正申告書を出す日までは、延滞税を数える期間に入れない特例があります（重加算税がかかる場合などを除く）。";
      } else {
        txt += "出す日に納めれば、数えるのは出す日までです。";
      }
      txt += "出した日から2か月（" + fd(two) + "）を過ぎて納めると、そこから先は" + rt2(two.getFullYear()) + "に上がります。延滞税は本税だけにかかり、加算税にはかかりません。";
      box("延滞税", "もとの期限の翌日から、納める日まで", txt, true);
      memo.push("延滞税：" + fd(st) + "から納める日まで" + (tok ? "（" + fd(addD(y1d, 1)) + "〜出す日は除く特例）" : ""));
    }

    li(PREP[naiyo]);
    li("作成コーナーの「更正の請求書・修正申告書作成コーナー」で修正申告書を作る");
    li("e-Taxで送るか、印刷して税務署に郵送・持参する");
    li("新たに納める税金を、出す日に納める（延滞税もいっしょに）");
    if (kubun.indexOf("なし") < 0) li("あとで届く加算税の通知を待ち、書かれた期限までに納める");

    if (tsuchi !== "none") ng.push("税務署から連絡が来ているときは、その連絡先に相談しながら進めます。");
    ng.push("加算税・延滞税の額や、どの区分にあたるかを決めるのは税務署です。このページの区分は目安です。");
    ng.push("出すのが遅れるほど、延滞税の日数がふえます。気づいたら、まず入れ直して増える額を確かめます。");
    ng.push(KAIGYO);
    return done(memo, ng);
  }
  function done(memo, ng) {
    $("memo").textContent = memo.join("\n"); $("ng").textContent = ng.join("\n");
    $("result").hidden = false;
    return true;
  }

  $("make").addEventListener("click", make);
  $("day").value = iso(new Date());
  $("mday").value = "2026-03-02";
  if (DEMO) {
    $("nen").value = "2025"; $("kata").value = "in"; $("mday").value = "2026-03-02";
    $("naiyo").value = "kyuyo"; $("dir").value = "up"; $("day").value = "2026-12-10"; $("tsuchi").value = "none";
    make();
  }
})();
