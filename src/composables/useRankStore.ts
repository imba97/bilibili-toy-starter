// filepath: src/composables/useRankStore.ts
//
// 排行榜全局共享状态 —— 由 rank.vue 在登录门卫放行后首次加载，index.vue 复用
// 同一份（签到后按提交返回的最高分更新，见 syncScore）。
//
// 动机：签到后立即跳到排行榜页时，由于服务端存储/同步存在延迟，如果每次进页
// 都重新拉一次，可能看到旧的天数。改为：进排行榜页时拉一次，之后榜单状态
// 在本地维护；签到成功直接本地 +1，排行榜页无需重新拉即反映新分数。
//
// 注意：**本 store 不做登录判断**。它读的 rank.me / cloud 都要求已登录，因此
// 只应在 LoginGate 确认登录后调用 load()（见 src/components/LoginGate.vue）；
// 未登录时一次都不该被调用，否则就是「未登录」报错的来源。
//
// 设计：
//   - 模块级 ref + load() 是单例，整个 SPA 共享同一份榜单。
//   - "我"的匹配锚点仍是 nickname（与 rank.vue 历史实现一致）；
//     rankItem 本身不带 toyOpenId/mid，所以 nickname 是当前唯一可用的稳定标识。
//   - bumpMyScore(delta) 走「本地优先」策略：找到 list 中 nickname === me.nickname 的
//     行就 +delta；找不到（未上榜 / nick 不匹配）则跳过 list 更新，但 myRank 的
//     score 仍然同步 +delta 以反映真实累计天数。
//   - load() 走服务端真实拉取，供首次加载 + 手动刷新使用；仍保持幂等。
//   - 「不上榜」是云存储里的一条用户偏好（RANK_HIDE_KEY），load() 时读、点击时写；
//     渲染层用 visibleList 把「我」剔掉并把名次重新编号（不留空洞），
//     原始 list 仍是服务端真值。详见 hiddenFromRank / visibleList。
//
// 类型：直接使用全局 `ToySDK.*` 命名空间。声明的权威源在 `bilibili-toy` 包内
// (`bilibili-toy/types/toy-sdk.d.ts`，通过 package.json#exports 暴露)，本仓库
// 在 tsconfig.json 的 `compilerOptions.types` 里挂上该子路径即可全局可用，升级 SDK 自动生效。
// 与 src/pages/* / src/mock/* 一致。`bilibili-toy` 包本身没有 export ToySDK。

import { computed, ref } from 'vue'
import { toy } from 'bilibili-toy'
import { cloud, rank, user } from '@/mock'
import { initToy, toErrorMessage } from './useToy'

/**
 * 云存储 key：我是否选择「不上榜」。'1' = 不上榜；缺省 / 其他值 = 正常上榜。
 * 与 checkin 的 `ci_*` 系列同属本 Toy 的业务数据（云存储只存字符串）。
 */
export const RANK_HIDE_KEY = 'ci_hide_rank'

/**
 * 排行榜模块级共享状态 —— 模块首次访问时实例化，App 整个生命周期内复用。
 *
 * 测试注意：模块级 ref 在 `import` 时即实例化，意味着
 *   - 在 vitest 里若两个 test file 都 import 这个模块，它们会共享同一份
 *     list / myRank / me —— vi.resetModules() 或 beforeEach 显式赋值是
 *     必要的隔离手段。
 *   - 单 SPA 实例里这是想要的：App.vue load() 一次，所有页共享。
 */
const list = ref<ToySDK.RankItem[]>([])
// 旧宿主只返回榜单切片，无法由列表长度推断实际参与人数。
const participantCount = ref<number | null>(null)
const myRank = ref<ToySDK.MyRankResp | null>(null)
const me = ref<ToySDK.UserProfileResp | null>(null)

/**
 * 我是否已选择「不上榜」。
 *
 * 隐藏偏好只影响本人的榜单视图。rank.clear() 会删除所有周期的成绩，
 * 签到页还需要总榜最高分来修复云存储，因此切换显示时保留服务端记录。
 */
const hiddenFromRank = ref(false)

// 列表的初次加载由 rank.vue 负责（App 不再首屏预拉）：本 store 不再被任何页面
// 在挂载时自动调用，只有登录门卫放行后才 load()，避免未登录时空发请求。
// loading 初始为 true —— 进排行榜页时先渲染「加载榜单中…」，load() 完成后落定，
// 免得首帧闪一下「还没有人上榜」。
const loading = ref(true)
const refreshing = ref(false)
const errorMessage = ref('')
/** 是否有一次成功的首次加载 —— 用于让消费者区分「还没拉过」与「拉过为空」 */
const hasLoaded = ref(false)
/**
 * runId：每次 load() 入口自增，旧的 load() 在 await 回来后若发现 runId 已变，
 * 直接丢弃自己的结果 —— 保证「最后一次调用」覆盖所有更早的调用，避免
 * 路由快速切换 / 用户狂点刷新时旧响应污染最新状态。
 */
let runId = 0

/**
 * 「我」的榜单行判定 —— 只按 nickname 比对（与 rank.vue 历史实现、bumpMyScore 一致）。
 * RankItem 不带 toyOpenId/mid，nickname 是当前唯一可用的锚点；极端情况下同昵称
 * 用户会被误判，属于 SDK 能力边界内的已知近似。
 */
function isMeEntry(entry: ToySDK.RankItem): boolean {
  const nick = me.value?.nickname
  return !!nick && entry.nickname === nick
}

/**
 * 对外展示用的榜单：选了「不上榜」就把「我」那行剔除，**并重新编号**。
 *
 * 重新编号是刻意的：剔除后如果保留服务端名次，榜单会出现名次空洞
 * （1 2 3 4 6 …），看起来像渲染 bug。既然我这一行不展示，对看榜的人来说
 * 「原来的第 6 名」就是第 5 名 —— 名次跟着可见列表走（原本第 2 名顶上来当第 1）。
 * 名次只用于渲染（奖牌图标、名次列），没有任何逻辑依赖「展示名次 === 服务端名次」。
 *
 * **纯展示层，绝不回写接口**：
 *   - filter / map 都返回新数组、新对象（`{ ...e, rank }`），list 里的原始条目不被改；
 *   - 「不上榜」只往云存储写一条偏好，不调用 rank.submit / rank.list 等任何接口，
 *     服务端榜单（含我的真实名次、别人的名次）保持原样；
 *   - myRank / myRank.rank 也一律保留服务端值，只被顶部横幅消费。
 * 原始 list 仍是服务端真值 —— bumpMyScore / isMeEntry 等按完整数据计算。
 */
const visibleList = computed(() => {
  if (!hiddenFromRank.value) return list.value
  return list.value
    .filter((e: ToySDK.RankItem) => !isMeEntry(e))
    .map((e: ToySDK.RankItem, i: number) => ({ ...e, rank: i + 1 }))
})

async function readLeaderboard() {
  // 旧 SDK 可能没有方法，新 SDK 连接旧宿主时也可能在调用后才报告 unsupported。
  if (toy.mockEnabled() || typeof (await toy.ready()).getRankInfo === 'function') {
    try {
      return await rank.info()
    } catch (error) {
      if (!error || typeof error !== 'object' || !('type' in error) || error.type !== 'unsupported') {
        throw error
      }
    }
  }
  return { list: await rank.list(), total: null }
}

/**
 * 首次加载或重新拉取榜单。榜单、个人排名、资料和偏好并行读取，由调用方决定
 * 是否展示。`initToy` 必须在调用前确保 toy 已 ready（mock 模式下是 no-op）。
 *
 * 并发策略：不去互斥排队，而是用 runId 让旧调用"无害化" —— 首次挂载与手动刷新
 * 都能各自进入，并各自完成；最晚回来的那次覆盖结果。
 */
async function load(): Promise<void> {
  const myRun = ++runId
  refreshing.value = true
  errorMessage.value = ''
  try {
    await initToy()
    const [board, mine, profile, flags] = await Promise.all([
      readLeaderboard(),
      rank.me(),
      user.profile().catch((): ToySDK.UserProfileResp | null => null),
      // 「不上榜」偏好读取失败不阻塞榜单展示（读不到就按正常上榜渲染）
      cloud.get([RANK_HIDE_KEY]).catch((): Record<string, string> => ({}))
    ])
    if (myRun !== runId) return // 更新的 load() 已经盖过我了，写结果反而会回滚
    list.value = board.list
    participantCount.value = board.total
    myRank.value = mine
    me.value = profile
    hiddenFromRank.value = flags[RANK_HIDE_KEY] === '1'
    hasLoaded.value = true
  } catch (err) {
    if (myRun !== runId) return
    participantCount.value = null
    errorMessage.value = toErrorMessage(err)
    throw err
  } finally {
    if (myRun === runId) {
      refreshing.value = false
      loading.value = false
    }
  }
}

/**
 * 提交累计天数。排行榜读取有缓存延迟，提交返回的总榜最高分可以立即使用。
 * 同步失败时保留签到结果，下一次打开首页会再次对账。
 */
async function syncScore(total: number): Promise<boolean> {
  if (total <= 0) return false
  try {
    const { score } = await rank.submit({ score: total })
    if (myRank.value && score > myRank.value.score) {
      bumpMyScore(score - myRank.value.score)
    }
    return score >= total
  } catch {
    return false
  }
}

/**
 * 本地 +delta：我上榜了就把 list 里那行的 score 同步增加；myRank 始终反映。
 *
 * 不发起任何网络请求 —— 服务端的真实 score 已在签到时通过 rank.submit 上报。
 * 仅作为「在服务端分数到达前的瞬时视图修正」，下次 reload() 仍以服务端为准。
 *
 * 「未上榜 / nick 不匹配」两种情况下不影响 list：list 是 top-N 固定切片，
 * 把「我」强行塞进去会破坏 rank 编号 / 顺序，违背 SDK 语义。
 *
 * @param delta  提交返回的最高分与本地成绩之差
 */
function bumpMyScore(delta: number): void {
  if (delta <= 0 || !myRank.value) return
  const score = myRank.value.score + delta
  const meNick = me.value?.nickname
  // 1) 找到「我」在 list 里的位置 → 同步 +delta，按 score 重排，重算名次
  let foundLocalRank = -1
  if (meNick) {
    const idx = list.value.findIndex((e: ToySDK.RankItem) => e.nickname === meNick)
    if (idx !== -1) {
      const updated = list.value.map((e, i) =>
        i === idx ? { ...e, score, scoreNote: '' } : e
      )
      // 重新按 score 降序排序，避免 +delta 后位次错乱
      updated.sort((a, b) => b.score - a.score)
      list.value = updated.map((entry, i) => ({ ...entry, rank: i + 1 }))
      foundLocalRank = updated.findIndex((e) => e.nickname === meNick)
    }
  }
  // 2) myRank 同步：ranked 只在 list 内能找到「我」时才置 true（不要让 score>0
  //    误触发"已上榜"分支，避免未上榜用户的横幅切换成"已上榜"）
  myRank.value = {
    ranked: myRank.value.ranked || foundLocalRank !== -1,
    // 列表外保留原名次，刷新时再取服务端真值。
    rank: foundLocalRank !== -1 ? foundLocalRank + 1 : myRank.value.rank,
    score,
    scoreNote: ''
  }
}

/**
 * 切换「不上榜」：先写云存储（持久化，刷新 / 换设备都生效），成功后再改本地状态。
 *
 * 顺序刻意是「先落盘、后改状态」：写失败时本地状态不动并向上抛错，调用方提示用户 ——
 * 不会出现「界面显示已隐藏，刷新后又冒出来」的假成功。
 *
 * 不动服务端分数：分数仍按签到事件正常 submit，
 * 恢复上榜后立刻按真实分数回到榜单。
 */
async function setHiddenFromRank(hidden: boolean): Promise<void> {
  await initToy()
  if (hidden) {
    await cloud.set({ [RANK_HIDE_KEY]: '1' })
  } else {
    // 恢复上榜直接删 key，云存储不留无用数据
    await cloud.remove([RANK_HIDE_KEY])
  }
  hiddenFromRank.value = hidden
}

export function useRankStore() {
  return {
    list,
    /**
     * 渲染用榜单（已剔除「不上榜」的我）。页面消费这个而不是 list ——
     * 需要真实榜单数据（含我自己）的逻辑留在 store 内部。
     */
    visibleList,
    participantCount,
    myRank,
    me,
    hiddenFromRank,
    loading,
    refreshing,
    errorMessage,
    hasLoaded,
    load,
    syncScore,
    bumpMyScore,
    isMeEntry,
    setHiddenFromRank
  }
}
