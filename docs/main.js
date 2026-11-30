// 아주 작은 동작 두 가지: 스크롤하면 머리글 밑줄, 이메일 주소 복사 버튼.
(function () {
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 4); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  var btn = document.querySelector('[data-copy]');
  var status = document.querySelector('.copy-status');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var text = btn.getAttribute('data-copy');
    var say = function (msg) {
      if (!status) return;
      status.textContent = msg;
      clearTimeout(say.t);
      say.t = setTimeout(function () { status.textContent = ''; }, 2500);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { say('복사했어요'); },
        function () { say('복사하지 못했어요'); }
      );
    } else {
      say('주소를 길게 눌러 복사해 주세요');
    }
  });
})();
