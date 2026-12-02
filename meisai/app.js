(function () {
  var DEMO = location.search.indexOf("demo") >= 0;
  if (location.search.indexOf("mihon") >= 0) document.body.className = "mihon";
  var N = 6;
  var KUBUN = ["診療・治療", "医薬品購入", "介護保険サービス", "その他の医療費"];
  function $(id) { return document.getElementById(id); }
  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }
  function num(id) { var v = String($(id).value).replace(/[,，円\s]/g, ""); if (v === "") return null; var n = Number(v); return isFinite(n) && n >= 0 ? Math.floor(n) : NaN; }
  function box(k, v, s, no) {
    var el = document.createElement("div"); el.className = "big" + (no ? " no" : "");
    el.innerHTML = '<div class="k"></div><div class="v"></div><div class="s"></div>';
    el.querySelector(".k").textContent = k; el.querySelector(".v").textContent = v; el.querySelector(".s").textContent = s;
    $("sum").appendChild(el);
  }
  function li(t) { var e = document.createElement("li"); e.textContent = t; $("todo").appendChild(e); }

  var h = "", opt = KUBUN.map(function (k, i) { return '<option value="' + i + '">' + k + "</option>"; }).join("");
  for (var i = 1; i <= N; i++) {
    h += '<div class="row"><div class="t">支払い ' + i + '</div>' +
      '<label class="f" for="hi' + i + '">医療を受けた人<span class="hint">例：本人、妻、長女</span></label><input type="text" id="hi' + i + '">' +
      '<label class="f" for="sa' + i + '">病院・薬局などの名前</label><input type="text" id="sa' + i + '">' +
      '<label class="f" for="ku' + i + '">区分</label><select id="ku' + i + '">' + opt + '</select>' +
      '<label class="f" for="ki' + i + '">払った額（円）</label><input type="number" inputmode="numeric" min="0" id="ki' + i + '">' +
      '<label class="f" for="ho' + i + '">そのうち保険などで戻る額（円）<span class="hint">この支払いに対して出るものだけ。なければ空けたまま</span></label><input type="number" inputmode="numeric" min="0" id="ho' + i + '"></div>';
  }
  $("rows").innerHTML = h;

  function showT() { $("tsuchiBox").hidden = $("tsuchi").value !== "yes"; }
  $("tsuchi").addEventListener("change", showT); showT();

  function make() {
    $("sum").innerHTML = ""; $("todo").innerHTML = ""; $("result").hidden = true;
    var useT = $("tsuchi").value === "yes";
    var memo = [], ng = [];
    var t1 = 0, t2 = 0, t3 = 0;
    if (useT) {
      t1 = num("t1"); var t2r = num("t2"); t3 = num("t3");
      if (isNaN(t1) || isNaN(t2r) || isNaN(t3)) { alert("額は数字だけで入れてください"); return false; }
      t1 = t1 || 0; t3 = t3 || 0; t2 = t2r === null ? t1 : t2r;
      if (t2 > t1) { alert("「その年に実際に払った額」が、通知に載っている額より大きくなっています。見直してください"); return false; }
      if (t3 > t2) { alert("「戻る額」が、その年に払った額より大きくなっています。見直してください"); return false; }
    }
    var groups = {}, order = [], bad = false, over = [], any = false;
    for (var i = 1; i <= N; i++) {
      var ki = num("ki" + i), ho = num("ho" + i);
      if (ki === null) continue;
      if (isNaN(ki) || isNaN(ho)) { bad = true; continue; }
      any = true; ho = ho || 0;
      var hi = $("hi" + i).value.trim() || "（受けた人）", sa = $("sa" + i).value.trim() || "（支払先）", ku = KUBUN[Number($("ku" + i).value)];
      if (ho > ki) { over.push("支払い" + i); ho = ki; }
      var key = hi + "|" + sa + "|" + ku;
      if (!groups[key]) { groups[key] = { hi: hi, sa: sa, ku: ku, ki: 0, ho: 0, n: 0 }; order.push(key); }
      groups[key].ki += ki; groups[key].ho += ho; groups[key].n++;
    }
    if (bad) { alert("額は数字だけで入れてください"); return false; }
    if (!useT && !any) { alert("払った額を1つ以上入れてください"); return false; }

    var u = 0, e = 0;
    order.forEach(function (k) { u += groups[k].ki; e += groups[k].ho; });
    var A = t2 + u, B = t3 + e, C = Math.max(0, A - B);

    if (useT) box("1. 医療費通知の欄", "㋐ " + yen(t2) + "　㋑ " + yen(t3), "(1)には通知の額 " + yen(t1) + "、(2)㋐にはそのうちその年に払った額、(3)㋑には戻る額を書きます。", false);
    if (order.length) box("2. 医療費の明細の欄", order.length + "行にまとまります", "領収書の枚数ではなく、受けた人・支払先・区分ごとに1行です。合計は ㋒ " + yen(u) + "、㋓ " + yen(e) + "。", false);
    else box("2. 医療費の明細の欄", "書く行はありません", "通知に載っていない支払いがなければ、2は空けたままです。", false);
    box("医療費の合計", "A " + yen(A) + "　B " + yen(B), "A（払った医療費）からB（戻る額）を引くと " + yen(C) + "。ここから、所得の合計額の5％か10万円の少ないほうを引いたものが控除額になります（その先は申告書の所得で決まります）。", C === 0);

    if (useT) {
      memo.push("■1 医療費通知に記載された事項");
      memo.push("　(1) " + yen(t1));
      memo.push("　(2)㋐ " + yen(t2) + "　(3)㋑ " + yen(t3));
    }
    memo.push("■2 医療費（上記1以外）の明細");
    if (!order.length) memo.push("　（書く行はありません）");
    order.forEach(function (k) {
      var g = groups[k];
      memo.push("　" + g.hi + "／" + g.sa + "／" + g.ku);
      memo.push("　　(4) " + yen(g.ki) + "　(5) " + yen(g.ho) + (g.n > 1 ? "（" + g.n + "件分）" : ""));
    });
    memo.push("　2の合計 ㋒ " + yen(u) + "　㋓ " + yen(e));
    memo.push("■医療費の合計");
    memo.push("　A（㋐＋㋒） " + yen(A));
    memo.push("　B（㋑＋㋓） " + yen(B));
    $("memo").textContent = memo.join("\n");

    li("1月〜12月に払った医療費の領収書と、医療費通知を集める");
    if (useT) li("通知に載っている分は、明細書の1に書いて通知を申告書に添える。同じ支払いの領収書を2にも書かない（二重になる）");
    li("通知に載っていない支払いを、受けた人・病院ごとに足して、明細書の2に書く");
    li("作成コーナーで出すなら、画面の案内に沿って同じ額を入れる（明細書は自動で作られる）。領収書が多いときは国税庁の「医療費集計フォーム」も使える");
    li("領収書は申告書に付けず、確定申告の期限から5年間、家で保管する（税務署から見せてと言われることがある）");

    if (useT && t2 < t1) ng.push("通知に前の年に払った分が入っていました。その分は、その年の医療費に入れません。");
    if (useT) ng.push("退職などで健康保険が変わった年は、通知が保険ごとに分かれます。今の保険の通知に載っていない期間の分は、前の保険の通知か、領収書から2に書きます。");
    if (over.length) ng.push(over.join("・") + "：戻る額が払った額より大きくなっていたので、払った額までにしてまとめました。見直してください。");
    ng.push("戻る額（高額療養費・生命保険の入院給付金など）は、その給付の対象になった医療費の行に書きます。");
    ng.push("医療費通知を添えた分の領収書は、税務署から見せてと言われる対象から外れます。通知に載っていない分は、領収書が証拠になるので捨てないでください。");
    ng.push("その支払いが医療費控除の対象になるかは、このページでは判断しません。迷うものは税務署で確かめてください。");
    $("ng").textContent = ng.join("\n");
    $("result").hidden = false;
    return true;
  }

  $("make").addEventListener("click", make);
  if (DEMO) {
    $("tsuchi").value = "yes"; showT();
    $("t1").value = "68400"; $("t2").value = "61200"; $("t3").value = "0";
    $("hi1").value = "本人"; $("sa1").value = "A歯科"; $("ku1").value = "0"; $("ki1").value = "42000";
    $("hi2").value = "本人"; $("sa2").value = "A歯科"; $("ku2").value = "0"; $("ki2").value = "18500";
    $("hi3").value = "長女"; $("sa3").value = "Bドラッグ"; $("ku3").value = "1"; $("ki3").value = "3280";
    $("hi4").value = "本人"; $("sa4").value = "C病院"; $("ku4").value = "0"; $("ki4").value = "96000"; $("ho4").value = "50000";
    make();
    if (document.body.className === "mihon") {
      var rs = document.querySelectorAll(".row");
      for (var j = 1; j < rs.length; j++) rs[j].hidden = true;
    }
  }
})();
