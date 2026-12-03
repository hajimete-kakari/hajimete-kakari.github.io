(function () {
  var DEMO = location.search.indexOf("demo") >= 0;
  if (location.search.indexOf("mihon") >= 0) document.body.className = "mihon";
  var $ = function (id) { return document.getElementById(id); };
  var RATE = 0.0162;      // 協会けんぽ 介護保険料率（令和8年度）
  var NINI_CAP = 32;      // 任意継続の標準報酬月額の上限（万円）
  var ZENKOKU = 6225;     // 第9期 第1号保険料 全国平均（月額）

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) { if (!s) return null; var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function jd(d) { return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日"; }
  function jm(d) { return d.getFullYear() + "年" + (d.getMonth() + 1) + "月"; }
  function prevMonth(d) { return new Date(d.getFullYear(), d.getMonth() - 1, 1); }
  function nextMonth(d) { return new Date(d.getFullYear(), d.getMonth() + 1, 1); }
  function yen(n) { return Math.round(n).toLocaleString("ja-JP") + "円"; }
  // 年齢に「達する日」＝その年齢の誕生日の前日
  function reach(b, age) {
    if (b.getMonth() === 1 && b.getDate() === 29) return new Date(b.getFullYear() + age, 1, 28); // 2/29生まれは2/28
    return new Date(b.getFullYear() + age, b.getMonth(), b.getDate() - 1);
  }
  function fy(d) { return d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; }

  function big(k, v, s, no) {
    return '<div class="big' + (no ? " no" : "") + '"><div class="k">' + k + '</div><div class="v">' + v + "</div>" + (s ? '<div class="s">' + s + "</div>" : "") + "</div>";
  }

  if (DEMO) {
    $("birth").value = "1962-03-10";
    $("kijun").value = "2026-12-03";
    $("hoken").value = "nini";
    $("kumiai").value = "kyokai";
    $("hyojun").value = "30";
    $("nenkin").value = "unk";
  } else {
    $("kijun").value = iso(new Date());
  }

  function run() {
    var b = parse($("birth").value), k = parse($("kijun").value) || new Date();
    var hoken = $("hoken").value, kumiai = $("kumiai").value, nenkin = $("nenkin").value;
    var hy = parseFloat($("hyojun").value);
    if (!(hy > 0)) hy = 0;
    var sum = "", todo = [], memo = [], ng = [];
    if (!b) {
      $("result").hidden = false;
      $("sum").innerHTML = big("入力", "生年月日を入れてください", "", true);
      $("todo").innerHTML = ""; $("memo").textContent = ""; $("ng").textContent = "";
      return;
    }
    var r40 = reach(b, 40), r65 = reach(b, 65);
    var m40 = new Date(r40.getFullYear(), r40.getMonth(), 1);
    var m65 = new Date(r65.getFullYear(), r65.getMonth(), 1);
    var kind = k < r40 ? "u40" : (k < r65 ? "g2" : "g1");
    var first = b.getDate() === 1;
    var hokenName = { kaisha: "会社の健康保険", nini: "任意継続", kokuho: "国民健康保険", fuyo: "家族の健康保険の扶養" }[hoken];

    // 1. 区分
    if (kind === "u40") {
      sum += big("その日の区分", "まだ介護保険料はかかりません（40歳になる前）",
        "40歳に達する日（誕生日の前日）は " + jd(r40) + "。" + jm(m40) + "分から、健康保険の保険料に介護保険料が加わります。");
    } else if (kind === "g2") {
      sum += big("その日の区分", "40〜64歳の介護保険料（第2号被保険者）",
        hoken === "fuyo"
          ? jm(m40) + "分から介護保険の対象です。扶養に入っているあいだは、" + jm(prevMonth(m65)) + "分まで、健康保険のほうでまかなわれます。"
          : jm(m40) + "分から対象です。" + jm(prevMonth(m65)) + "分まで、入っている健康保険の保険料と一緒に払います。");
    } else {
      sum += big("その日の区分", "65歳以上の介護保険料（第1号被保険者）",
        jm(m65) + "分から、住んでいる市区町村に払います。健康保険の保険料とは別です。");
    }

    // 2. だれに・どう払うか ／ 3. 月額の目安
    if (kind === "g1") {
      var how;
      if (nenkin === "over") {
        how = "年18万円以上の年金があるので、いずれ年金から引かれる形（特別徴収・偶数月の年6回）になる見込みです。ただし65歳になってすぐや転入してすぐは、しばらく納付書（または口座振替）で払います。";
      } else if (nenkin === "under") {
        how = "年金が年18万円未満か、まだ受け取っていないので、納付書か口座振替で払います（普通徴収）。";
      } else {
        how = "年金のどれか1つが年18万円以上なら、いずれ年金から引かれます。それ以外は納付書か口座振替です。";
      }
      sum += big("だれに・どう払うか", "住んでいる市区町村へ", how);
      sum += big("月額の目安", "市区町村と所得の段階で決まります",
        "第9期（2024〜2026年度）の基準額の全国平均は月" + yen(ZENKOKU) + "です。前の年の所得などで段階が決まり、基準額より低い人も高い人もいます。額は市区町村からの通知で確かめます。");
      var fy65 = fy(r65) === fy(k);
      if (fy65 && nenkin !== "under") {
        sum += big("65歳になった年度の払い方", "その年度は納付書のことが多い",
          "年度の途中で65歳になった人は、その年度は納付書で払う市（仙台市など）があり、年金から引かれるまで半年〜1年ほどかかる市（神戸市など）もあります。");
      }
      if (hoken === "kaisha") {
        sum += big("給料から引かれる分", jm(m65) + "分から、介護保険料は引かれなくなります",
          "健康保険料は引き続き給料から引かれます。介護保険料は市区町村に払う形に変わるだけで、なくなるわけではありません。", true);
      } else if (hoken === "nini") {
        sum += big("任意継続の保険料", jm(m65) + "分から、介護分がなくなります",
          "任意継続の保険料は下がりますが、そのぶん市区町村に介護保険料を払います。");
      } else if (hoken === "kokuho" && !fy65) {
        sum += big("国保の保険料", "介護分はありません",
          "国保の介護分は " + jm(prevMonth(m65)) + "分までで終わっています。いまの国保の保険料には、介護分は入っていません。");
      } else if (hoken === "kokuho") {
        sum += big("国保の保険料", "介護分は " + jm(prevMonth(m65)) + "分まで",
          "65歳になる年度の国保の介護分は、65歳になる月の前月分までを月割りにして、その年度の支払いにならしている市（世田谷区など）があります。市区町村の介護保険料とは期間が重なりません。");
      } else {
        sum += big("扶養に入っている場合", "介護保険料は自分で市区町村に払います",
          "健康保険の扶養に入っていても、65歳からの介護保険料は本人に通知が来ます。");
      }
    } else {
      var who, amount = "", amountS = "";
      if (hoken === "kaisha") {
        who = big("だれに・どう払うか", "会社の健康保険料と一緒に、給料から",
          "会社への請求は翌月です。給料から引かれるのも、翌月の給料からのことが多いです（会社で確かめてください）。");
        if (hy) {
          var full = hy * 10000 * RATE;
          amount = "月 約" + yen(full / 2) + "（あなたの負担）";
          amountS = "協会けんぽの1.62%で、標準報酬月額" + hy + "万円のとき。全体の" + yen(full) + "を会社と半分ずつです。";
          if (kumiai !== "kyokai") amountS += "健康保険組合・共済組合は料率がちがいます。組合の料率で確かめてください。";
        }
      } else if (hoken === "nini") {
        who = big("だれに・どう払うか", "任意継続の保険料に含めて、全額を自分で",
          "毎月の納付書や口座振替で、健康保険の分と一緒に払います。会社の負担はなくなります。");
        if (hy) {
          var base = Math.min(hy, NINI_CAP);
          amount = "月 約" + yen(base * 10000 * RATE) + "（全額あなた）";
          amountS = "協会けんぽの1.62%で、標準報酬月額" + base + "万円" + (hy > NINI_CAP ? "（上限の32万円で計算）" : "") + "のとき。";
          if (kumiai !== "kyokai") amountS += "健康保険組合の任意継続は、上限や料率が組合ごとにちがいます。";
        }
      } else if (hoken === "kokuho") {
        who = big("だれに・どう払うか", "国保の保険料の「介護分」として",
          "国保の保険料に介護分が足され、世帯主に通知が来ます。");
        amount = "市区町村で決まります";
        amountS = "前の年の所得から計算します。たとえば世田谷区の2026年度は、所得割2.43%・均等割 年17,800円・上限 年17万円です（40〜64歳の人の分）。";
      } else {
        who = big("だれに・どう払うか", "あなたが別に払う介護保険料はありません",
          "協会けんぽでは、扶養されている40〜64歳の人の分を別に払う決まりはありません。");
        if (kumiai !== "kyokai") {
          amountS = "健康保険組合では、家族（被保険者）が40歳未満か65歳以上のときに、組合の決まりで家族の保険料に介護分が足されることがあります。";
        }
      }
      if (kind === "u40") who = who.replace('<div class="k">だれに・どう払うか</div>', '<div class="k">40歳（' + jm(m40) + '分）からの払い方</div>');
      sum += who;
      if (amount) sum += big("月額の目安（介護保険料の分）", amount, amountS);
      else if (amountS) sum += big("月額の目安（介護保険料の分）", "0円（あなたの分）", amountS);
      else if (hoken === "kaisha" || hoken === "nini") sum += big("月額の目安（介護保険料の分）", "標準報酬月額を入れると出ます", "給与明細の健康保険料の欄か、会社からの通知で確かめられます。", true);

      sum += big("65歳になったら", jm(m65) + "分から市区町村へ",
        "65歳に達する日（誕生日の前日）は " + jd(r65) + "。" + (hoken === "fuyo"
          ? "扶養に入ったままでも、" + jm(m65) + "分からは本人が市区町村に払います。"
          : jm(prevMonth(m65)) + "分までは今の健康保険と一緒に払い、" + jm(m65) + "分からは市区町村に払います。"));
    }

    // 次にやること
    if (kind === "u40") {
      if (hoken === "kaisha") todo.push(jm(nextMonth(m40)) + "ごろの給与明細で、健康保険の欄に介護保険料が加わったかを見る（会社への届け出は要りません）");
      if (hoken === "nini") todo.push("40歳の月から任意継続の保険料が変わります。協会けんぽ・組合からの通知と、納付書の額を確かめる");
      if (hoken === "kokuho") todo.push("40歳になった年度は、国保の保険料に介護分が足されて、通知が来直します。額が変わる理由として覚えておく");
      if (hoken === "fuyo") todo.push("扶養のままなら、あなたが別に払うものはありません。扶養から外れるときは、次の保険で介護分がかかります");
    } else if (kind === "g2") {
      if (hoken === "kaisha") {
        todo.push("給与明細の健康保険の欄に、介護保険料が入っているかを見る");
        todo.push("辞めるなら、次の保険（任意継続・国保・家族の扶養）で介護分がどうなるかを比べる（任意継続は全額自分・国保は介護分つき・扶養は別に払わない）");
      }
      if (hoken === "nini") {
        todo.push("任意継続の納付書の額に、介護保険料が入っているかを確かめる");
        todo.push("納付の期限を過ぎると任意継続から外れることがあるので、口座振替などで払い忘れを防ぐ");
      }
      if (hoken === "kokuho") todo.push("国保の保険料の通知で、「介護分」の額を確かめる");
      if (hoken === "fuyo") todo.push("扶養から外れたら、次の保険で介護分がかかるので、外れる日を覚えておく");
      todo.push(jm(m65) + "（65歳に達する月）が近づいたら、市区町村からの介護保険料の通知を待つ（届いたら口座振替の申し込みを考える）");
    } else {
      todo.push("市区町村から届く介護保険料の通知（納入通知書・決定通知）で、段階と額を確かめる");
      if (nenkin !== "under") todo.push("年金から引かれる前の納付書の分は、払い忘れないように口座振替を申し込むと楽です（年金から引かれるようになると、口座振替から切り替わります）");
      else todo.push("納付書の分は、口座振替を申し込んでおくと払い忘れを防げます");
      if (nenkin !== "under") todo.push("年金から引かれ始めるときは、前もって知らせ（特別徴収開始通知書など）が届く市があります。届いたら、納付書との二重払いになっていないかを見る");
    }
    todo.push("払った・引かれた介護保険料は、年末調整か確定申告の社会保険料控除に入れる（その年に払った全額）");

    // 一言
    if (kind === "g1") {
      memo.push("介護保険料の通知について聞きたいです。\n" + jm(m65) + "に65歳になりました。\n今の段階と、年金から引かれ始める\n時期を教えてください。");
    } else if (hoken === "kaisha") {
      memo.push("給与の介護保険料について聞きたいです。\n" + (kind === "u40" ? jm(m40) + "に40歳になるので、\nいつの給料から引かれるか" : jm(m65) + "に65歳になるので、\nいつの給料から引かれなくなるか") + "\n教えてください。");
    } else if (hoken === "nini") {
      memo.push("任意継続の保険料について聞きたいです。\n" + (kind === "u40" ? jm(m40) + "に40歳になります。" : jm(m65) + "に65歳になります。") + "\n介護保険料の分が変わる月と、\n新しい額を教えてください。");
    } else if (hoken === "kokuho") {
      memo.push("国保の保険料の介護分について聞きたいです。\n" + (kind === "u40" ? jm(m40) + "に40歳になります。\n介護分が足される月と額" : jm(m65) + "に65歳になります。\n介護分が終わる月と、\n市の介護保険料との関係") + "を教えてください。");
    } else {
      memo.push("扶養に入っている家族の介護保険料について\n聞きたいです。私は" + (kind === "u40" ? "40歳になります" : "40〜64歳です") + "。\n別に払うものがあるか教えてください。");
    }

    // 気をつけること
    if (first) ng.push("・1日生まれの人は、誕生日の前日が前の月の末日なので、40歳・65歳の扱いが1か月早くなります（この結果はそれで出しています）。");
    if (kind === "g1" && hoken === "kaisha") ng.push("・給料から介護保険料が引かれなくなっても、払わなくてよくなったわけではありません。市区町村から通知が来ます。");
    if (kind === "g1") ng.push("・65歳以上の介護保険料を1年以上納めないと、介護サービスの費用をいったん全額払う形になり、1年6か月以上で払い戻しの一時差し止め、2年以上で自己負担が3割（3割の人は4割）に上がる、と案内している市があります（名古屋市など）。");
    if (kind !== "g1" && hoken === "kokuho") ng.push("・国保の介護分は市区町村ごとに料率がちがいます。引っ越すと額が変わります。");
    if (kind === "g2" && (hoken === "nini" || hoken === "kaisha") && kumiai === "unk") ng.push("・健康保険の運営元がわからないときは、協会けんぽの料率（1.62%）で出しています。組合なら料率がちがいます。");
    if (kind === "g2" && fy(r65) === fy(k)) ng.push("・今年度中に65歳になります。65歳の月からは市区町村の介護保険料、前の月までは健康保険の介護分です。同じ月を二重に払うことはありません。");
    if (!ng.length) ng.push("・保険料の額を決めるのは、健康保険の運営元と市区町村です。通知の額を優先してください。");

    $("result").hidden = false;
    $("sum").innerHTML = sum;
    $("todo").innerHTML = todo.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    $("memo").textContent = memo.join("\n\n");
    $("ng").textContent = ng.join("\n");
    if (!DEMO) $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("make").addEventListener("click", run);
  if (DEMO) run();
})();
