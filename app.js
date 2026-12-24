// ==========================================
// 夜翎专属 · 全站独立运行管理
// 适用于首页、爱人主页及后续功能页面
// ==========================================

(function () {

    'use strict';

    // 防止同一页面重复加载
    if (window.__YELING_APP_INITIALIZED__) {
        return;
    }

    window.__YELING_APP_INITIALIZED__ = true;


    // ======================================
    // 一、判断是否从手机主屏幕独立启动
    // ======================================

    function isStandaloneMode() {

        // iPhone、iPad 独立运行模式
        const iosStandalone =
            window.navigator.standalone === true;

        // 支持标准独立运行模式的浏览器
        const standardStandalone =
            window.matchMedia(
                '(display-mode: standalone)'
            ).matches;

        return iosStandalone || standardStandalone;
    }


    // ======================================
    // 二、定义当前应用运行范围
    // ======================================

    const APP_SCOPE = '/Yeling/';


    // ======================================
    // 三、判断是否为应用内部链接
    // ======================================

    function isInternalLink(url) {

        // 必须属于当前网站
        if (url.origin !== window.location.origin) {
            return false;
        }

        // 必须属于夜翎专属应用目录
        if (!url.pathname.startsWith(APP_SCOPE)) {
            return false;
        }

        return true;
    }


    // ======================================
    // 四、仅在独立运行模式下处理站内跳转
    // ======================================

    if (!isStandaloneMode()) {
        return;
    }


    // 给当前页面添加独立运行标记
    document.documentElement.classList.add(
        'is-standalone'
    );


    // ======================================
    // 五、统一监听所有站内链接
    // ======================================

    document.addEventListener('click', function (event) {

        // 已经被其他功能处理过的点击不再干预
        if (event.defaultPrevented) {
            return;
        }

        // 不干预鼠标右键和快捷键操作
        if (
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        // 确保点击对象有效
        if (!(event.target instanceof Element)) {
            return;
        }

        // 自动寻找被点击的链接
        // 点击卡片、文字、头像或图标都可以识别
        const link = event.target.closest('a[href]');

        if (!link) {
            return;
        }

        const href = link.getAttribute('href');

        if (!href || !href.trim()) {
            return;
        }

        // 不干预页面内部锚点
        if (href.trim().startsWith('#')) {
            return;
        }

        // 不干预文件下载
        if (link.hasAttribute('download')) {
            return;
        }

        // 不干预明确要求新窗口打开的链接
        const target = (
            link.getAttribute('target') || ''
        ).toLowerCase();

        if (target && target !== '_self') {
            return;
        }

        // 允许未来的特殊链接跳过统一管理
        if (link.hasAttribute('data-no-app-nav')) {
            return;
        }

        let destination;

        try {

            destination = new URL(
                href,
                document.baseURI
            );

        } catch (error) {

            return;
        }

        // 只处理普通网页链接
        if (
            destination.protocol !== 'https:' &&
            destination.protocol !== 'http:'
        ) {
            return;
        }

        // 外部网站由系统正常处理
        if (!isInternalLink(destination)) {
            return;
        }

        // 同一页面中的锚点跳转保持默认行为
        if (
            destination.pathname ===
                window.location.pathname &&
            destination.search ===
                window.location.search &&
            destination.hash
        ) {
            return;
        }

        // 阻止链接默认打开方式
        event.preventDefault();

        // 在当前应用窗口中请求页面跳转
        window.location.assign(destination.href);

    });

})();
