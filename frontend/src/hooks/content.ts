import { createContext, useContext } from 'react'
import { getContent, showDemoByDefault } from '../data/content'

export const ContentContext = createContext(getContent(showDemoByDefault))
export const useContent = () => useContext(ContentContext)
