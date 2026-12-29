import Card from '../../components/Card'
import PageLayout from '../../components/PageLayout'

export default function ManagementHome() {
  return (
    <PageLayout>
      <h1 className="text-2xl font-bold">Management home</h1>
      <Card title="Coming next">
        <p className="text-sm text-slate-600">Provider document checks will be here.</p>
      </Card>
    </PageLayout>
  )
}
