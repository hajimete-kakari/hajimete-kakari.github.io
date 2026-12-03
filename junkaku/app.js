(function () {
  var DEMO = location.search.indexOf("demo") >= 0;
  if (location.search.indexOf("mihon") >= 0) document.body.className = "mihon";
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  function $(id) { return document.getElementById(id); }
  function pd(s) { var a = s.split("-"); return new Date(Number(a[0]), Number(a[1]) - 1, Number(a[2])); }
  function fd(d) { return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + WD[d.getDay()] + "）"; }
  function iso(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd; }
  function addD(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function box(k, v, s, no) {
    var e = document.createElement("div"); e.className = "big" + (no ? " no" : "");
    e.innerHTML = '<div class="k"></div><div class="v"></div><div class="s"></div>';
    e.children[0].textContent = k; e.children[1].textContent = v; e.children[2].textContent = s || "";
    $("sum").appendChild(e);
  }
  function li(t) { var e = document.createElement("li"); e.textContent = t; $("todo").appendChild(e); }
  // 知った日の翌日から4か月：4か月後の同じ日（なければその月の末日）
  function kigen(k) {
    var y = k.getFullYear(), m = k.getMonth() + 4, d = k.getDate();
    var last = new Date(y, m + 1, 0).getDate();
    var e = new Date(y, m, Math.min(d, last)), moved = false;
    while (true) {
      var w = e.getDay(), mo = e.getMonth() + 1, da = e.getDate();
      if (w === 0 || w === 6 || (mo === 12 && da >= 29) || (mo === 1 && da <= 3)) { e = addD(e, 1); moved = true; } else break;
    }
    return { d: e, moved: moved };
  }

  if (DEMO) { $("shibo").value = "2027-02-10"; $("shitta").value = "2027-02-10"; $("shu").value = "yame"; $("kojo").value = "yes"; $("zen").value = "not"; $("nin").value = "2"; }

  function make() {
    $("sum").innerHTML = ""; $("todo").innerHTML = "";
    if (!$("shibo").value) { alert("亡くなった日を入れてください"); return; }
    var sb = pd($("shibo").value);
    var st = $("shitta").value ? pd($("shitta").value) : sb;
    if (st < sb) st = sb;
    var shu = $("shu").value, hoka = $("hoka").value, kojo = $("kojo").value, zen = $("zen").value, nin = $("nin").value;
    var y = sb.getFullYear();
    var kg = kigen(st);
    var early = (sb.getMonth() === 0) || (sb.getMonth() === 1) || (sb.getMonth() === 2 && sb.getDate() <= 15);

    // 要るかの見込み
    var need, needS, no = false;
    if (shu === "jigyo" || shu === "nen4" || hoka === "yes") {
      need = "出す必要がある見込み";
      if (shu === "jigyo") needS = "自営業や家賃などの収入は、会社の年末調整や年金の天引きで税金が決まらないためです。もうけが少なく税金がかからない場合は要らないこともあるので、税務署で確かめます。";
      else if (shu === "nen4") needS = "公的年金が年400万円を超えると、年金の人の「確定申告が要らない」条件から外れます。";
      else needS = "給料・年金のほかの所得が20万円を超えると、確定申告が要る条件にあたります。";
      no = true;
    } else if (shu === "zai") {
      need = "要らない見込み（会社の年末調整で済むことが多い）";
      needS = "勤めている間に亡くなった人は、会社が亡くなった日までの給料で年末調整をする対象です。会社に、年末調整をしたかと源泉徴収票を確かめます。";
    } else if (shu === "yame") {
      need = "出す義務はない見込み。税金が戻るなら出せる";
      needS = "年の途中で辞めて年末調整を受けていない人は、天引きされた税金が多めになっていて、出すと戻ることがあります。戻すための申告は、翌年1月1日から5年のあいだ出せます。";
    } else {
      need = "要らない見込み（年金400万円以下・ほかの所得20万円以下）";
      needS = "公的年金の人の「確定申告が要らない」条件にあたります。医療費などで税金が戻るなら、出すことはできます。";
    }
    if (hoka === "unk" && !no) { need = "ほかの所得しだい（" + need.replace(/（.*）$/, "").replace("。税金が戻るなら出せる", "") + "）"; needS += " 給料・年金のほかの所得が20万円を超えていたら、出す必要があります。"; }
    if (kojo === "yes" && shu === "zai" && !no) needS += " 医療費などで税金が戻るなら、年末調整のあとでも準確定申告を出すことはできます。";
    box("亡くなった年（" + y + "年分）の準確定申告", need, needS, no);

    var ks = "亡くなったことを知った日（" + fd(st) + "）の翌日から4か月以内。" + (kg.moved ? "終わりの日が土日・年末年始にあたるため、次の平日にしています。" : "") + "祝日にあたるときは次の日になります。";
    if (!no) ks += " 税金が戻るためだけに出すときは、この日を過ぎても5年のあいだ出せます。";
    box("いつまでに出す？（納める税金も同じ日まで）", fd(kg.d), ks);

    if (early) {
      if (zen === "not") box("前の年（" + (y - 1) + "年分）の確定申告", "これも同じ日までに出す", "1月1日〜3月15日に、前の年の分を出さないまま亡くなったときは、前の年の分も、知った日の翌日から4か月以内です。", true);
      else if (zen === "unk") box("前の年（" + (y - 1) + "年分）の確定申告", "出していたかを先に確かめる", "まだ出していなくて、要る人だったときは、前の年の分も同じ日までです。家にある控えを探すか、税務署で確かめます。");
    }
    box("どこに出す？", "亡くなった人の住所の税務署", "亡くなった当時の納税地（ふつうは住所）の税務署です。相続人の住所の税務署ではありません。");
    box("だれが出す？", nin === "2" ? "相続人みんなで1通（連署）か、それぞれ" : "相続する人（あなた）",
      nin === "2" ? "相続人の名前・住所・続柄を書いた「付表」を付けて、全員の名前で1通にします。別々に出すこともできますが、ほかの相続人の名前を書き、出した中身をほかの相続人に知らせます。" : "申告書に「付表」（相続人の名前・住所・続柄などを書く紙）を付けて出します。");

    // やること
    li("亡くなった人の、その年の収入の書類を集める（会社の源泉徴収票、年金の源泉徴収票、自営業なら帳簿や通帳）");
    if (shu === "zai") li("会社に、亡くなった日までの給料で年末調整をしたかを聞き、源泉徴収票をもらう");
    if (shu === "yame") li("辞めた会社の源泉徴収票を探す（なければ会社に出し直しを頼む）");
    if (shu === "nen" || shu === "nen4") li("年金の源泉徴収票を探す（届いていなければ年金の窓口に聞く）");
    if (kojo === "yes") li("医療費の領収書と保険料の払った記録を、亡くなった日までに払った分だけ分けておく（亡くなった後に家族が払った分は入らない）");
    li("相続人が何人かを確かめ、" + (nin === "2" ? "みんなで1通にするか、別々に出すかを話しておく" : "付表に書く自分の住所・続柄を用意する"));
    if (nin === "2") li("税金が戻るとき、代表の1人の口座に入れてもらうなら、付表とは別に「委任状」を用意する");
    li(fd(kg.d) + "までに、亡くなった人の住所の税務署に出す（e-Taxでも出せる）。わからないところは税務署に相談する");

    var memo = "亡くなった日：" + fd(sb) + "\n知った日：" + fd(st) +
      "\n期限：" + fd(kg.d) + "\n" + y + "年分：" + need +
      (early && zen !== "done" ? "\n" + (y - 1) + "年分：" + (zen === "not" ? "同じ期限で出す" : "出していたか確かめる") : "") +
      "\n出す先：亡くなった人の住所の税務署" +
      "\n相続人：" + (nin === "2" ? "2人以上（付表・連署か別々＋通知）" : "1人（付表）");
    $("memo").textContent = memo;

    var ng = "・医療費・社会保険料・生命保険料などの控除は、亡くなった日までに本人が払った分だけです。\n" +
      "・扶養している家族の判定は、亡くなった日の状態で見ます。\n" +
      "・相続税の申告とは別のものです。\n" +
      "・遺族が受け取る年金の扱いや、税額は、税務署で確かめてください。";
    $("ng").textContent = ng;
    $("result").hidden = false;
    if (!DEMO) $("result").scrollIntoView({ behavior: "smooth" });
  }
  $("make").addEventListener("click", make);
  if (DEMO) make();
})();
