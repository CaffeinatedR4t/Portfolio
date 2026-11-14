import { useParams } from 'react-router-dom'
import { projects } from '../data/projects.js'
import PlaceholderPage from './PlaceholderPage'

export default function ProjectPlaceholderPage() {
  const { projectSlug } = useParams()
  const project = projects.find(item => item.slug === projectSlug)
  return <PlaceholderPage title={project ? project.title : '404'} />
}
