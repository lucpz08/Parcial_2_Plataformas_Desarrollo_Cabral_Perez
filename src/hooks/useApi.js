import { useCallback, useEffect, useRef, useState } from 'react'

export function useApi(loader, deps = []) {
  const depsKey = JSON.stringify(deps)
  const [version, setVersion] = useState(0)
  const requestKey = `${depsKey}#${version}`
  const [state, setState] = useState({ key: null, data: undefined, error: null })
  const loaderRef = useRef(loader)

  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    let active = true
    loaderRef
      .current()
      .then((data) => {
        if (active) setState({ key: requestKey, data, error: null })
      })
      .catch((error) => {
        if (active) setState((current) => ({ key: requestKey, data: current.data, error }))
      })
    return () => {
      active = false
    }
  }, [requestKey])

  const reload = useCallback(() => setVersion((current) => current + 1), [])
  const setData = useCallback((updater) => {
    setState((current) => ({
      ...current,
      data: typeof updater === 'function' ? updater(current.data) : updater,
    }))
  }, [])

  const loading = state.key !== requestKey
  return { data: state.data, error: loading ? null : state.error, loading, reload, setData }
}
