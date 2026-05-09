import type {
  ToolResultBlockParam,
  ToolUseBlockParam,
} from '@anthropic-ai/sdk/resources/index.mjs'
import type {
  ElicitRequestURLParams,
  ElicitResult,
} from '@modelcontextprotocol/sdk/types.js'
import type { UUID } from 'crypto'
import type { z } from 'zod/v4'
import type { Command } from './commands.js'
import type { CanUseToolFn } from './hooks/useCanUseTool.js'
import type { ThinkingConfig } from './utils/thinking.js'

export type ToolInputJSONSchema = {
  [x: string]: unknown
  type: 'object'
  properties?: {
    [x: string]: unknown
  }
}

import type { Notification } from './context/notifications.js'
import type {
  MCPServerConnection,
  ServerResource,
} from './services/mcp/types.js'
import type {
  AgentDefinition,
  AgentDefinitionsResult,
} from './tools/AgentTool/loadAgentsDir.js'
import type {
  AssistantMessage,
  AttachmentMessage,
  Message,
  ProgressMessage,
  SystemLocalCommandMessage,
  SystemMessage,
  UserMessage,
} from './types/message.js'
// 从集中位置导入权限类型以打破导入循环
// 从集中位置导入 PermissionResult 以打破导入循环
import type {
  AdditionalWorkingDirectory,
  PermissionMode,
  PermissionResult,
} from './types/permissions.js'
// 从集中位置导入工具进度类型以打破导入循环
import type {
  AgentToolProgress,
  BashProgress,
  MCPProgress,
  REPLToolProgress,
  SkillToolProgress,
  TaskOutputProgress,
  ToolProgressData,
  WebSearchProgress,
} from './types/tools.js'
import type { FileStateCache } from './utils/fileStateCache.js'
import type { DenialTrackingState } from './utils/permissions/denialTracking.js'
import type { SystemPrompt } from './utils/systemPromptType.js'
import type { ContentReplacementState } from './utils/toolResultStorage.js'

// 重新导出进度类型以保持向后兼容性
export type {
  AgentToolProgress,
  BashProgress,
  MCPProgress,
  REPLToolProgress,
  SkillToolProgress,
  TaskOutputProgress,
  WebSearchProgress,
}

import type { SpinnerMode } from './components/Spinner.js'
import type { QuerySource } from './constants/querySource.js'
import type { SDKStatus } from './entrypoints/agentSdkTypes.js'
import type { AppState } from './state/AppState.js'
import type {
  HookProgress,
  PromptRequest,
  PromptResponse,
} from './types/hooks.js'
import type { AgentId } from './types/ids.js'
import type { DeepImmutable } from './types/utils.js'
import type { AttributionState } from './utils/commitAttribution.js'
import type { FileHistoryState } from './utils/fileHistory.js'
import type { Theme, ThemeName } from './utils/theme.js'

export type QueryChainTracking = {
  chainId: string
  depth: number
}

export type ValidationResult =
  | { result: true }
  | {
      result: false
      message: string
      errorCode: number
    }

export type SetToolJSXFn = (
  args: {
    jsx: React.ReactNode | null
    shouldHidePromptInput: boolean
    shouldContinueAnimation?: true
    showSpinner?: boolean
    isLocalJSXCommand?: boolean
    isImmediate?: boolean
    /** 设置为 true 可清除本地 JSX 命令（例如从其 onDone 回调中） */
    clearLocalJSX?: boolean
  } | null,
) => void

// 从集中位置导入工具权限类型以打破导入循环
import type { ToolPermissionRulesBySource } from './types/permissions.js'

// 重新导出以保持向后兼容性
export type { ToolPermissionRulesBySource }

// 对导入的类型应用 DeepImmutable
export type ToolPermissionContext = DeepImmutable<{
  mode: PermissionMode
  additionalWorkingDirectories: Map<string, AdditionalWorkingDirectory>
  alwaysAllowRules: ToolPermissionRulesBySource
  alwaysDenyRules: ToolPermissionRulesBySource
  alwaysAskRules: ToolPermissionRulesBySource
  isBypassPermissionsModeAvailable: boolean
  isAutoModeAvailable?: boolean
  strippedDangerousRules?: ToolPermissionRulesBySource
  /** 当为 true 时，权限提示会自动拒绝（例如无法显示 UI 的后台代理） */
  shouldAvoidPermissionPrompts?: boolean
  /** 当为 true 时，在显示权限对话框前等待自动检查（分类器、钩子）完成（协调器工作进程） */
  awaitAutomatedChecksBeforeDialog?: boolean
  /** 存储模型启动的计划模式进入前的权限模式，以便在退出时恢复 */
  prePlanMode?: PermissionMode
}>

export const getEmptyToolPermissionContext: () => ToolPermissionContext =
  () => ({
    mode: 'default',
    additionalWorkingDirectories: new Map(),
    alwaysAllowRules: {},
    alwaysDenyRules: {},
    alwaysAskRules: {},
    isBypassPermissionsModeAvailable: false,
  })

export type CompactProgressEvent =
  | {
      type: 'hooks_start'
      hookType: 'pre_compact' | 'post_compact' | 'session_start'
    }
  | { type: 'compact_start' }
  | { type: 'compact_end' }

export type ToolUseContext = {
  options: {
    commands: Command[]
    debug: boolean
    mainLoopModel: string
    tools: Tools
    verbose: boolean
    thinkingConfig: ThinkingConfig
    mcpClients: MCPServerConnection[]
    mcpResources: Record<string, ServerResource[]>
    isNonInteractiveSession: boolean
    agentDefinitions: AgentDefinitionsResult
    maxBudgetUsd?: number
    /** 自定义系统提示词，用于替换默认的系统提示词 */
    customSystemPrompt?: string
    /** 附加系统提示词，追加在主系统提示词之后 */
    appendSystemPrompt?: string
    /** 覆盖 querySource 用于分析追踪 */
    querySource?: QuerySource
    /** 可选的回调函数，用于获取最新工具列表（例如 MCP 服务器在查询过程中连接后） */
    refreshTools?: () => Tools
  }
  abortController: AbortController
  readFileState: FileStateCache
  getAppState(): AppState
  setAppState(f: (prev: AppState) => AppState): void
  /**
   * 始终共享的 setAppState，用于会话范围的基础设施（后台任务、会话钩子）。
   * 与 setAppState 不同（对异步代理是无效操作，参见 createSubagentContext），
   * 此方法始终能访问根存储，因此任何嵌套深度的代理都可以注册/清理跨越单个回合的基础设施。
   * 仅由 createSubagentContext 设置；主线程上下文回退到 setAppState。
   */
  setAppStateForTasks?: (f: (prev: AppState) => AppState) => void
  /**
   * 处理由工具调用错误 (-32042) 触发的 URL 引导的可选处理器。
   * 在打印/SDK 模式下，委托给 structuredIO.handleElicitation。
   * 在 REPL 模式下，此值为 undefined，使用基于队列的 UI 路径。
   */
  handleElicitation?: (
    serverName: string,
    params: ElicitRequestURLParams,
    signal: AbortSignal,
  ) => Promise<ElicitResult>
  setToolJSX?: SetToolJSXFn
  addNotification?: (notif: Notification) => void
  /** 向 REPL 消息列表追加仅用于 UI 的系统消息。在 normalizeMessagesForAPI 边界处被剥离 — Exclude<> 使其成为类型强制行为。 */
  appendSystemMessage?: (
    msg: Exclude<SystemMessage, SystemLocalCommandMessage>,
  ) => void
  /** 发送操作系统级别的通知（iTerm2、Kitty、Ghostty、铃声等） */
  sendOSNotification?: (opts: {
    message: string
    notificationType: string
  }) => void
  nestedMemoryAttachmentTriggers?: Set<string>
  /**
   * 本次会话中已作为 nested_memory 附件注入的 CLAUDE.md 路径。
   * 用于 memoryFilesToAttachments 的去重 — readFileState 是一个 LRU 缓存，
   * 在繁忙会话中会淘汰条目，因此仅使用 .has() 检查可能会重复注入同一个 CLAUDE.md 数十次。
   */
  loadedNestedMemoryPaths?: Set<string>
  dynamicSkillDirTriggers?: Set<string>
  /** 本次会话中通过 skill_discovery 发现的技能名称。仅用于遥测（提供给 was_discovered）。 */
  discoveredSkillNames?: Set<string>
  userModified?: boolean
  setInProgressToolUseIDs: (f: (prev: Set<string>) => Set<string>) => void
  /** 仅在交互式（REPL）上下文中连接；SDK/QueryEngine 不设置此值。 */
  setHasInterruptibleToolInProgress?: (v: boolean) => void
  setResponseLength: (f: (prev: number) => number) => void
  /** 仅 Ant：推送新的 API 指标条目用于 OTPS 追踪。
   *  由子代理流式处理在新 API 请求开始时调用。 */
  pushApiMetricsEntry?: (ttftMs: number) => void
  setStreamMode?: (mode: SpinnerMode) => void
  onCompactProgress?: (event: CompactProgressEvent) => void
  setSDKStatus?: (status: SDKStatus) => void
  openMessageSelector?: () => void
  updateFileHistoryState: (
    updater: (prev: FileHistoryState) => FileHistoryState,
  ) => void
  updateAttributionState: (
    updater: (prev: AttributionState) => AttributionState,
  ) => void
  setConversationId?: (id: UUID) => void
  agentId?: AgentId // 仅对子代理设置；会话 ID 使用 getSessionId()。钩子使用此字段区分子代理调用。
  agentType?: string // 子代理类型名称。对于主线程的 --agent 类型，钩子回退到 getMainThreadAgentType()。
  /** 当为 true 时，即使钩子自动批准也必须始终调用 canUseTool。
   *  由推测功能用于覆盖文件路径重写。 */
  requireCanUseTool?: boolean
  messages: Message[]
  fileReadingLimits?: {
    maxTokens?: number
    maxSizeBytes?: number
  }
  globLimits?: {
    maxResults?: number
  }
  toolDecisions?: Map<
    string,
    {
      source: string
      decision: 'accept' | 'reject'
      timestamp: number
    }
  >
  queryTracking?: QueryChainTracking
  /** 请求用户交互式提示的回调工厂。
   * 返回绑定到给定源名称的提示回调。
   * 仅在交互式（REPL）上下文中可用。 */
  requestPrompt?: (
    sourceName: string,
    toolInputSummary?: string | null,
  ) => (request: PromptRequest) => Promise<PromptResponse>
  toolUseId?: string
  criticalSystemReminder_EXPERIMENTAL?: string
  /** 当为 true 时，即使对子代理也要保留消息上的 toolUseResult。
   * 用于进程内队友，其转录内容对用户可见。 */
  preserveToolUseResults?: boolean
  /** 异步子代理的本地拒绝追踪状态，其 setAppState 是无效操作。
   *  没有此状态，拒绝计数器永远不会累积，回退到提示的阈值永远不会达到。可变 —
   *  权限代码就地更新它。 */
  localDenialTracking?: DenialTrackingState
  /**
   * 每个对话线程的工具结果预算的内容替换状态。
   * 当存在时，query.ts 应用聚合工具结果预算。
   * 主线程：REPL 配置一次（永不重置 — 过期的 UUID 键无效）。
   * 子代理：createSubagentContext 默认克隆父级状态（缓存共享分支需要相同的决策），
   * 或 resumeAgentBackground 线程从侧链记录重建状态。
   */
  contentReplacementState?: ContentReplacementState
  /**
   * 父级渲染的系统提示词字节，在回合开始时冻结。
   * 由分叉子代理用于共享父级的提示词缓存 — 在分叉生成时重新调用
   * getSystemPrompt() 可能会导致差异（GrowthBook 冷启动→热启动）
   * 并破坏缓存。参见 forkSubagent.ts。
   */
  renderedSystemPrompt?: SystemPrompt
}

// 从集中位置重新导出 ToolProgressData
export type { ToolProgressData }

export type Progress = ToolProgressData | HookProgress

export type ToolProgress<P extends ToolProgressData> = {
  toolUseID: string
  data: P
}

export function filterToolProgressMessages(
  progressMessagesForMessage: ProgressMessage[],
): ProgressMessage<ToolProgressData>[] {
  return progressMessagesForMessage.filter(
    (msg): msg is ProgressMessage<ToolProgressData> =>
      msg.data?.type !== 'hook_progress',
  )
}

export type ToolResult<T> = {
  data: T
  newMessages?: (
    | UserMessage
    | AssistantMessage
    | AttachmentMessage
    | SystemMessage
  )[]
  // contextModifier 仅对非并发安全的工具生效。
  contextModifier?: (context: ToolUseContext) => ToolUseContext
  /** MCP 协议元数据（structuredContent、_meta），传递给 SDK 消费者 */
  mcpMeta?: {
    _meta?: Record<string, unknown>
    structuredContent?: Record<string, unknown>
  }
}

export type ToolCallProgress<P extends ToolProgressData = ToolProgressData> = (
  progress: ToolProgress<P>,
) => void

// 任何输出带字符串键对象的 schema 类型
export type AnyObject = z.ZodType<{ [key: string]: unknown }>

/**
 * 检查工具是否匹配给定名称（主名称或别名）。
 */
export function toolMatchesName(
  tool: { name: string; aliases?: string[] },
  name: string,
): boolean {
  return tool.name === name || (tool.aliases?.includes(name) ?? false)
}

/**
 * 从工具列表中按名称或别名查找工具。
 */
export function findToolByName(tools: Tools, name: string): Tool | undefined {
  return tools.find(t => toolMatchesName(t, name))
}

export type Tool<
  Input extends AnyObject = AnyObject,
  Output = unknown,
  P extends ToolProgressData = ToolProgressData,
> = {
  /**
   * 工具重命名时用于向后兼容的可选别名。
   * 除了主名称外，还可以通过这些别名之一查找工具。
   */
  aliases?: string[]
  /**
   * ToolSearch 用于关键字匹配的单行能力描述短语。
   * 当工具被延迟加载时，帮助模型通过关键字搜索找到此工具。
   * 3-10 个单词，无尾随句点。
   * 优先选择工具名称中未包含的术语（例如 NotebookEdit 的 'jupyter'）。
   */
  searchHint?: string
  call(
    args: z.infer<Input>,
    context: ToolUseContext,
    canUseTool: CanUseToolFn,
    parentMessage: AssistantMessage,
    onProgress?: ToolCallProgress<P>,
  ): Promise<ToolResult<Output>>
  description(
    input: z.infer<Input>,
    options: {
      isNonInteractiveSession: boolean
      toolPermissionContext: ToolPermissionContext
      tools: Tools
    },
  ): Promise<string>
  readonly inputSchema: Input
  // MCP 工具的类型，可以直接以 JSON Schema 格式指定其输入 schema
  // 而不是从 Zod schema 转换
  readonly inputJSONSchema?: ToolInputJSONSchema
  // 可选的，因为 TungstenTool 未定义此属性。TODO：使其成为必需。
  // 当我们这样做时，我们还可以使其更加类型安全。
  outputSchema?: z.ZodType<unknown>
  inputsEquivalent?(a: z.infer<Input>, b: z.infer<Input>): boolean
  isConcurrencySafe(input: z.infer<Input>): boolean
  isEnabled(): boolean
  isReadOnly(input: z.infer<Input>): boolean
  /** 默认值为 false。仅当工具执行不可逆操作（删除、覆盖、发送）时设置。 */
  isDestructive?(input: z.infer<Input>): boolean
  /**
   * 当工具运行时用户提交新消息时应该发生什么。
   *
   * - `'cancel'` — 停止工具并丢弃其结果
   * - `'block'`  — 继续运行；新消息等待
   *
   * 未实现时默认为 `'block'`。
   */
  interruptBehavior?(): 'cancel' | 'block'
  /**
   * 返回有关此工具使用是否为搜索或读取操作的信息，
   * 这些操作应该在 UI 中折叠为紧凑显示。示例包括
   * 文件搜索（Grep、Glob）、文件读取（Read）以及 bash 命令如 find、
   * grep、wc 等。
   *
   * 返回一个对象，指示操作是否为搜索或读取操作：
   * - `isSearch: true` 表示搜索操作（grep、find、glob 模式）
   * - `isRead: true` 表示读取操作（cat、head、tail、文件读取）
   * - `isList: true` 表示目录列表操作（ls、tree、du）
   * - 如果操作不应折叠，所有值都可以为 false
   */
  isSearchOrReadCommand?(input: z.infer<Input>): {
    isSearch: boolean
    isRead: boolean
    isList?: boolean
  }
  isOpenWorld?(input: z.infer<Input>): boolean
  requiresUserInteraction?(): boolean
  isMcp?: boolean
  isLsp?: boolean
  /**
   * 当为 true 时，此工具被延迟加载（发送时带有 defer_loading: true），
   * 需要先使用 ToolSearch 才能调用它。
   */
  readonly shouldDefer?: boolean
  /**
   * 当为 true 时，此工具永不延迟 — 即使启用了 ToolSearch，其完整 schema 也会出现在
   * 初始提示词中。对于 MCP 工具，通过 `_meta['anthropic/alwaysLoad']` 设置。
   * 用于模型在第一轮必须看到的工具，无需 ToolSearch 往返。
   */
  readonly alwaysLoad?: boolean
  /**
   * 对于 MCP 工具：从 MCP 服务器接收的服务器名称和工具名称（未规范化）。
   * 无论 `name` 是否带有前缀（mcp__server__tool）或无前缀（CLAUDE_AGENT_SDK_MCP_NO_PREFIX 模式），
   * 所有 MCP 工具都具有此字段。
   */
  mcpInfo?: { serverName: string; toolName: string }
  readonly name: string
  /**
   * 工具结果在持久化到磁盘之前的最大字符数。
   * 超过此限制时，结果保存到文件中，Claude 收到的是带有文件路径的预览，
   * 而不是完整内容。
   *
   * 对于输出永远不应持久化的工具（例如 Read，持久化会创建 Read→文件→Read 的循环，
   * 且工具已通过自身限制进行自我约束），设置为 Infinity。
   */
  maxResultSizeChars: number
  /**
   * 当为 true 时，为此工具启用严格模式，使 API 更严格地遵守工具指令和参数 schema。
   * 仅在启用 tengu_tool_pear 时应用。
   */
  readonly strict?: boolean

  /**
   * 在观察者看到之前对 tool_use 输入的副本调用（SDK 流、
   * 转录、canUseTool、PreToolUse/PostToolUse 钩子）。就地修改
   * 以添加遗留/派生字段。必须是幂等的。原始的 API 绑定输入
   * 永远不会被修改（保留提示词缓存）。当钩子/权限返回新的 updatedInput 时不重新应用 —
   * 这些输入拥有自己的形状。
   */
  backfillObservableInput?(input: Record<string, unknown>): void

  /**
   * 确定在此输入和当前上下文中是否允许运行此工具。
   * 它告知模型工具使用失败的原因，但不直接显示任何 UI。
   * @param input
   * @param context
   */
  validateInput?(
    input: z.infer<Input>,
    context: ToolUseContext,
  ): Promise<ValidationResult>

  /**
   * 确定是否询问用户权限。仅在 validateInput() 通过后调用。
   * 通用权限逻辑在 permissions.ts 中。此方法包含工具特定的逻辑。
   * @param input
   * @param context
   */
  checkPermissions(
    input: z.infer<Input>,
    context: ToolUseContext,
  ): Promise<PermissionResult>

  // 对文件路径进行操作的工具的可选方法
  getPath?(input: z.infer<Input>): string

  /**
   * 为钩子 `if` 条件准备匹配器（权限规则模式如
   * "Bash(git *)" 中的 "git *"）。每个钩子-输入对调用一次；任何
   * 昂贵的解析都在这里进行。返回一个针对每个钩子模式调用的闭包。
   * 如果未实现，仅工具名称级别的匹配生效。
   */
  preparePermissionMatcher?(
    input: z.infer<Input>,
  ): Promise<(pattern: string) => boolean>

  prompt(options: {
    getToolPermissionContext: () => Promise<ToolPermissionContext>
    tools: Tools
    agents: AgentDefinition[]
    allowedAgentTypes?: string[]
  }): Promise<string>
  userFacingName(input: Partial<z.infer<Input>> | undefined): string
  userFacingNameBackgroundColor?(
    input: Partial<z.infer<Input>> | undefined,
  ): keyof Theme | undefined
  /**
   * 透明包装器（例如 REPL）将所有渲染委托给其进度处理器，
   * 该处理器为每个内部工具调用发出原生外观的块。
   * 包装器本身不显示任何内容。
   */
  isTransparentWrapper?(): boolean
  /**
   * 返回此工具使用的简短字符串摘要，用于在紧凑视图中显示。
   * @param input 工具输入
   * @returns 简短字符串摘要，或 null 表示不显示
   */
  getToolUseSummary?(input: Partial<z.infer<Input>> | undefined): string | null
  /**
   * 返回人类可读的现在时态活动描述，用于 spinner 显示。
   * 示例："Reading src/foo.ts"、"Running bun test"、"Searching for pattern"
   * @param input 工具输入
   * @returns 活动描述字符串，或 null 回退到工具名称
   */
  getActivityDescription?(
    input: Partial<z.infer<Input>> | undefined,
  ): string | null
  /**
   * 返回此工具使用的紧凑表示形式，用于自动模式安全分类器。
   * 示例：Bash 的 `ls -la`、Edit 的 `/tmp/x: new content`。
   * 返回 '' 可在分类器转录中跳过此工具（例如无安全相关性的工具）。
   * 当调用者对值进行 JSON 包装时，可以返回对象以避免双重编码。
   */
  toAutoClassifierInput(input: z.infer<Input>): unknown
  mapToolResultToToolResultBlockParam(
    content: Output,
    toolUseID: string,
  ): ToolResultBlockParam
  /**
   * 可选。省略时，工具结果不渲染任何内容（与返回 null 相同）。
   * 对于结果在其他地方显示的工具省略此方法（例如 TodoWrite
   * 更新待办事项面板，而不是转录）。
   */
  renderToolResultMessage?(
    content: Output,
    progressMessagesForMessage: ProgressMessage<P>[],
    options: {
      style?: 'condensed'
      theme: ThemeName
      tools: Tools
      verbose: boolean
      isTranscriptMode?: boolean
      isBriefOnly?: boolean
      /** 原始的 tool_use 输入（如果可用）。对于引用所请求内容的紧凑结果摘要很有用（例如 "Sent to #foo"）。 */
      input?: unknown
    },
  ): React.ReactNode
  /**
   * renderToolResultMessage 在转录模式（verbose=true, isTranscriptMode=true）下显示的扁平化文本。
   * 对于转录搜索索引：索引统计此字符串中的出现次数，高亮覆盖层扫描实际屏幕缓冲区。
   * 为了使计数 ≡ 高亮，此方法必须返回最终可见的文本 — 而不是来自 mapToolResultToToolResultBlockParam 的模型面向序列化
   * （后者会添加系统提醒、持久化输出包装器）。
   *
   * Chrome 可以跳过（计数不足是可以接受的）。"Found 3 files in 12ms" 不值得索引。
   * 幻影是不可以接受的 — 此处声明但不渲染的文本是计数≠高亮的 bug。
   *
   * 可选：省略时 → 使用 transcriptSearch.ts 中的字段名称启发式算法。
   * 偏差由 test/utils/transcriptSearch.renderFidelity.test.tsx 捕获，
   * 该测试渲染示例输出并标记已索引但未渲染（幻影）或已渲染但未索引（计数不足警告）的文本。
   */
  extractSearchText?(out: Output): string
  /**
   * 渲染工具使用消息。请注意，`input` 是部分的，因为我们尽快渲染消息，
   * 可能在工具参数完全流式传输之前。
   */
  renderToolUseMessage(
    input: Partial<z.infer<Input>>,
    options: { theme: ThemeName; verbose: boolean; commands?: Command[] },
  ): React.ReactNode
  /**
   * 当此输出的非详细渲染被截断时返回 true（即点击展开会显示更多内容）。
   * 控制全屏模式下的点击展开 — 只有详细模式实际显示更多内容的消息才会获得悬停/点击功能。
   * 未设置表示永不截断。
   */
  isResultTruncated?(output: Output): boolean
  /**
   * 渲染一个可选标签，显示在工具使用消息之后。
   * 用于显示超时、模型、恢复 ID 等附加元数据。
   * 返回 null 表示不显示任何内容。
   */
  renderToolUseTag?(input: Partial<z.infer<Input>>): React.ReactNode
  /**
   * 可选。省略时，工具运行期间不显示进度 UI。
   */
  renderToolUseProgressMessage?(
    progressMessagesForMessage: ProgressMessage<P>[],
    options: {
      tools: Tools
      verbose: boolean
      terminalSize?: { columns: number; rows: number }
      inProgressToolCallCount?: number
      isTranscriptMode?: boolean
    },
  ): React.ReactNode
  renderToolUseQueuedMessage?(): React.ReactNode
  /**
   * 可选。省略时，回退到 <FallbackToolUseRejectedMessage />。
   * 仅为需要自定义拒绝 UI 的工具定义此方法（例如显示拒绝差异的文件编辑）。
   */
  renderToolUseRejectedMessage?(
    input: z.infer<Input>,
    options: {
      columns: number
      messages: Message[]
      style?: 'condensed'
      theme: ThemeName
      tools: Tools
      verbose: boolean
      progressMessagesForMessage: ProgressMessage<P>[]
      isTranscriptMode?: boolean
    },
  ): React.ReactNode
  /**
   * 可选。省略时，回退到 <FallbackToolUseErrorMessage />。
   * 仅为需要自定义错误 UI 的工具定义此方法（例如显示 "File not found" 而不是原始错误的搜索工具）。
   */
  renderToolUseErrorMessage?(
    result: ToolResultBlockParam['content'],
    options: {
      progressMessagesForMessage: ProgressMessage<P>[]
      tools: Tools
      verbose: boolean
      isTranscriptMode?: boolean
    },
  ): React.ReactNode

  /**
   * 将此工具的多个并行实例作为一组渲染。
   * @returns 要渲染的 React 节点，或 null 回退到单独渲染
   */
  /**
   * 将多个工具使用作为一组渲染（仅非详细模式）。
   * 在详细模式下，各个工具使用在其原始位置渲染。
   * @returns 要渲染的 React 节点，或 null 回退到单独渲染
   */
  renderGroupedToolUse?(
    toolUses: Array<{
      param: ToolUseBlockParam
      isResolved: boolean
      isError: boolean
      isInProgress: boolean
      progressMessages: ProgressMessage<P>[]
      result?: {
        param: ToolResultBlockParam
        output: unknown
      }
    }>,
    options: {
      shouldAnimate: boolean
      tools: Tools
    },
  ): React.ReactNode | null
}

/**
 * 工具集合。使用此类型而不是 `Tool[]`，以便更容易
 * 跟踪工具集在代码库中的组装、传递和过滤位置。
 */
export type Tools = readonly Tool[]

/**
 * `buildTool` 提供默认实现的方法。`ToolDef` 可以省略这些方法；
 * 生成的 `Tool` 始终具有它们。
 */
type DefaultableToolKeys =
  | 'isEnabled'
  | 'isConcurrencySafe'
  | 'isReadOnly'
  | 'isDestructive'
  | 'checkPermissions'
  | 'toAutoClassifierInput'
  | 'userFacingName'

/**
 * `buildTool` 接受的工具定义。形状与 `Tool` 相同，但默认方法是可选的 —
 * `buildTool` 会填充它们，因此调用者始终看到完整的 `Tool`。
 */
export type ToolDef<
  Input extends AnyObject = AnyObject,
  Output = unknown,
  P extends ToolProgressData = ToolProgressData,
> = Omit<Tool<Input, Output, P>, DefaultableToolKeys> &
  Partial<Pick<Tool<Input, Output, P>, DefaultableToolKeys>>

/**
 * 类型级别的展开，镜像 `{ ...TOOL_DEFAULTS, ...def }`。对于每个
 * 默认键：如果 D 提供了它（必需），D 的类型获胜；如果 D 省略了它
 * 或它是可选的（从约束中的 Partial<> 继承），则使用默认值填充。
 * 所有其他键直接来自 D — 保留参数数量、可选性和字面类型，
 * 与 `satisfies Tool` 的行为完全相同。
 */
type BuiltTool<D> = Omit<D, DefaultableToolKeys> & {
  [K in DefaultableToolKeys]-?: K extends keyof D
    ? undefined extends D[K]
      ? ToolDefaults[K]
      : D[K]
    : ToolDefaults[K]
}

/**
 * 从部分定义构建完整的 `Tool`，为常用的存根方法填充安全的默认值。
 * 所有工具导出都应通过此函数，以便默认值集中在一个地方，
 * 调用者永远不需要 `?.() ?? default`。
 *
 * 默认值（关键位置采用故障关闭策略）：
 * - `isEnabled` → `true`
 * - `isConcurrencySafe` → `false`（假设不安全）
 * - `isReadOnly` → `false`（假设写入）
 * - `isDestructive` → `false`
 * - `checkPermissions` → `{ behavior: 'allow', updatedInput }`（委托给通用权限系统）
 * - `toAutoClassifierInput` → `''`（跳过分类器 — 安全相关工具必须覆盖）
 * - `userFacingName` → `name`
 */
const TOOL_DEFAULTS = {
  isEnabled: () => true,
  isConcurrencySafe: (_input?: unknown) => false,
  isReadOnly: (_input?: unknown) => false,
  isDestructive: (_input?: unknown) => false,
  checkPermissions: (
    input: { [key: string]: unknown },
    _ctx?: ToolUseContext,
  ): Promise<PermissionResult> =>
    Promise.resolve({ behavior: 'allow', updatedInput: input }),
  toAutoClassifierInput: (_input?: unknown) => '',
  userFacingName: (_input?: unknown) => '',
}

// 默认值类型是 TOOL_DEFAULTS 的实际形状（参数可选，因此
// 0 参数和完整参数的调用站点都能通过类型检查 — 存根的参数数量不同，
// 测试依赖于此），而不是接口的严格签名。
type ToolDefaults = typeof TOOL_DEFAULTS

// D 从调用站点推断具体的对象字面量类型。约束为方法参数提供上下文类型；
// 约束位置的 `any` 是结构化的，从不泄漏到返回类型中。
// BuiltTool<D> 在类型级别镜像运行时的 `{...TOOL_DEFAULTS, ...def}`。
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyToolDef = ToolDef<any, any, any>

export function buildTool<D extends AnyToolDef>(def: D): BuiltTool<D> {
  // 运行时展开很简单；`as` 桥接了结构化 any 约束和精确的 BuiltTool<D> 返回类型之间的差距。
// 类型语义通过所有 60+ 个工具的 0 错误类型检查得到验证。
  return {
    ...TOOL_DEFAULTS,
    userFacingName: () => def.name,
    ...def,
  } as BuiltTool<D>
}
