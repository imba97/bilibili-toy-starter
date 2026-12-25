<script setup lang="ts">
import { dependencies } from '../../package.json'
import { REPO_URL } from '@/constants'

const sdkVersionRange = dependencies['bilibili-toy']
</script>

<template>
  <section class="w-full max-w-sm flex flex-col gap-4">
    <div
      class="w-full px-6 py-7 rounded-2xl bg-white shadow-sm border border-pink-200 flex flex-col gap-4"
    >
      <div class="flex items-center gap-3">
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          class="w-7 h-7 text-pink-500"
        >
          <path
            d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.56.4.933v2.587c0 .373-.124.684-.373.933-.249.25-.56.374-.934.374-.373 0-.684-.125-.933-.374-.25-.249-.374-.56-.374-.933v-2.587c0-.373.124-.684.374-.933.249-.249.56-.373.933-.373zm8 0c.373 0 .684.124.933.373.25.249.383.56.4.933v2.587c0 .373-.124.684-.373.933-.249.25-.56.374-.933.374-.373 0-.684-.125-.933-.374-.25-.249-.373-.56-.373-.933v-2.587c0-.373.124-.684.373-.933.249-.249.56-.373.933-.373z"
          />
        </svg>
        <h2 class="text-lg font-bold text-gray-700">关于本项目</h2>
      </div>

      <p class="text-sm text-gray-600 leading-relaxed">
        <span class="font-semibold text-pink-600">bilibili-toy-starter</span>
        是哔哩哔哩 Toy 平台的 Vue 3 脚手架，附带登录、每日签到和排行榜示例。
      </p>

      <ul class="flex flex-col gap-2 text-sm text-gray-600">
        <li class="flex items-start gap-2">
          <span aria-hidden="true" class="i-carbon:checkbox-checked-filled text-pink-500 mt-0.5 shrink-0" />
          <span><strong class="text-gray-700">每日签到</strong> 登录后查看 B 站等级，签到天数保存在自己的 Toy 云存储。</span>
        </li>
        <li class="flex items-start gap-2">
          <span aria-hidden="true" class="i-carbon:trophy text-pink-500 mt-0.5 shrink-0" />
          <span><strong class="text-gray-700">排行榜</strong> 查看参与人数和累计签到排名，可以在自己的页面隐藏本人条目。</span>
        </li>
        <li class="flex items-start gap-2">
          <span aria-hidden="true" class="i-carbon:share text-pink-500 mt-0.5 shrink-0" />
          <span><strong class="text-gray-700">分享成绩</strong> 当天签到后可分享签到图，图片只展示日期和累计天数。</span>
        </li>
      </ul>
    </div>

    <div
      class="w-full px-6 py-6 rounded-2xl bg-white shadow-sm border border-pink-200 flex flex-col gap-3"
    >
      <h3 class="text-base font-bold text-gray-700 flex items-center gap-2">
        <span aria-hidden="true" class="i-carbon:flash text-pink-500 text-lg" />
        开发与预览
      </h3>
      <p class="text-sm text-gray-600 leading-relaxed">
        本地开发和 B 站 Toy 预览使用示例数据。正式 Toy 中，签到和排行榜在登录后读取真实数据。
      </p>
      <p class="text-sm text-gray-600 leading-relaxed">
        使用 Vite 开发与构建，UnoCSS 编写样式，Vitest 测试业务逻辑，ESLint 和 nano-staged 检查代码。
      </p>
    </div>

    <div
      class="w-full px-6 py-6 rounded-2xl bg-white shadow-sm border border-pink-200 flex flex-col gap-3"
    >
      <h3 class="text-base font-bold text-gray-700 flex items-center gap-2">
        <span aria-hidden="true" class="i-carbon:package text-pink-500 text-lg" />
        bilibili-toy SDK
      </h3>
      <p class="text-sm text-gray-600 leading-relaxed">
        本项目通过 <code class="text-pink-600">{{ sdkVersionRange }}</code> 版本的 bilibili-toy 调用平台 SDK。
        下面的示例读取已登录用户的累计签到天数。
      </p>
      <pre
        class="text-xs leading-relaxed rounded-xl bg-gray-900 text-gray-100 p-4 overflow-x-auto font-mono"
      ><code>import { cloud, toy } from 'bilibili-toy'

await toy.ready()
const saved = await cloud.get(['ci_total'])
const checkinDays = saved.ci_total ?? '0'</code></pre>
      <a
        href="https://github.com/imba97/bilibili-toy#readme"
        target="_blank"
        rel="noopener noreferrer"
        class="self-start text-sm font-medium text-pink-600 underline underline-offset-2"
      >SDK 文档</a>
    </div>

    <div
      class="w-full px-6 py-6 rounded-2xl bg-white shadow-sm border border-pink-200 flex flex-col gap-3"
    >
      <h3 class="text-base font-bold text-gray-700 flex items-center gap-2">
        <span aria-hidden="true" class="i-carbon:rocket text-pink-500 text-lg" />
        Toy 发布
      </h3>
      <p class="text-sm text-gray-600 leading-relaxed">
        <strong class="text-gray-700">本地发布</strong> 构建后用 Toy CLI 生成预览，确认效果后提交审核。
      </p>
      <p class="text-sm text-gray-600 leading-relaxed">
        <strong class="text-gray-700">标签发布</strong> 为已有 Toy 配好 GitHub Actions 后，
        <code class="text-pink-600">pnpm release</code> 推送的
        <code class="text-pink-600">v*</code> 标签会触发测试、构建并提交更新审核。
      </p>
      <a
        :href="`${REPO_URL}#toy-发布`"
        target="_blank"
        rel="noopener noreferrer"
        class="self-start text-sm font-medium text-pink-600 underline underline-offset-2"
      >查看发布配置</a>
    </div>
  </section>
</template>
