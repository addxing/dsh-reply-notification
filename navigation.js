// 点击只保留最新会话；路由读取并清空它，不使用请求中的任何数据。
export function createNavigation(ctx) {
  let pending = null;
  let disposed = false;
  // 通过 get() 读取可选服务，避免未声明 inject 时访问属性报错；测试替身可直接传 connection。
  const connection = typeof ctx.get === 'function' ? ctx.get('connection') : ctx.connection;

  const dispose = ctx.effect(() => {
    const unregister = connection.fetch.register({
      path: '/api/reply-notification.next',
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: () => {
        const sessionId = pending;
        pending = null;
        return Response.json({ sessionId }, { headers: { 'cache-control': 'no-store' } });
      },
    });
    return () => {
      disposed = true;
      pending = null;
      return unregister();
    };
  }, 'reply-notification: navigation route');

  return {
    open(sessionId) {
      if (!disposed && typeof sessionId === 'string' && sessionId.length > 0) pending = sessionId;
    },
    dispose,
  };
}
