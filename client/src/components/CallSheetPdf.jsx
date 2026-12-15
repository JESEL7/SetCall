import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#141414',
    backgroundColor: '#ffffff',
    paddingTop: 28,
    paddingBottom: 44,
    paddingHorizontal: 30,
  },
  headerBanner: {
    backgroundColor: '#141414',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  brandText: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 15,
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  brandSub: {
    fontSize: 8,
    color: '#9ca3af',
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  docType: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11,
    color: '#ffffff',
    letterSpacing: 1.5,
  },
  dayBadge: {
    fontSize: 8.5,
    color: '#d1d5db',
    marginTop: 2,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1.5,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
    padding: 12,
    backgroundColor: '#fafafa',
  },
  prodTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 13,
    color: '#141414',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  metaLabel: {
    width: 78,
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  metaValue: {
    flex: 1,
    fontSize: 8.5,
    color: '#141414',
  },
  callTimeCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#141414',
    borderRadius: 6,
    padding: 12,
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
  },
  callLabel: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    color: '#6b7280',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  callTimeBig: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 20,
    color: '#141414',
    marginVertical: 4,
  },
  statsStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 6,
    marginTop: 4,
  },
  statItem: {
    alignItems: 'center',
  },
  statNum: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
    color: '#141414',
  },
  statLbl: {
    fontSize: 7,
    color: '#6b7280',
  },
  section: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9.5,
    color: '#141414',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 6,
    paddingBottom: 3,
    borderBottomWidth: 1.5,
    borderBottomColor: '#141414',
  },
  table: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  th: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    color: '#4b5563',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tableRowAlt: {
    backgroundColor: '#fcfcfd',
  },
  td: {
    fontSize: 8.5,
    color: '#1f2937',
  },
  tdBold: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 8.5,
    color: '#141414',
  },
  statusBadge: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    color: '#047857',
    backgroundColor: '#ecfdf5',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusPending: {
    color: '#b45309',
    backgroundColor: '#fffbeb',
  },
  statusOnSet: {
    color: '#0369a1',
    backgroundColor: '#f0f9ff',
  },
  emptyText: {
    padding: 10,
    fontSize: 8,
    color: '#9ca3af',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 30,
    right: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 6,
    fontSize: 7.5,
    color: '#9ca3af',
  },
});

function getStatusStyle(status) {
  if (status === 'Pending') return [styles.statusBadge, styles.statusPending];
  if (status === 'On Set') return [styles.statusBadge, styles.statusOnSet];
  return styles.statusBadge;
}

function CallSheetPage({ data }) {
  const scenes = data?.scenes || [];
  const schedule = data?.schedule || [];
  const cast = data?.cast || [];
  const crew = data?.crew || [];

  return (
      <Page size="A4" style={styles.page}>
        {/* Header Banner */}
        <View style={styles.headerBanner}>
          <View>
            <Text style={styles.brandText}>SetCall</Text>
            <Text style={styles.brandSub}>Film Production Call Sheet</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.docType}>CALL SHEET</Text>
            <Text style={styles.dayBadge}>
              Shoot Day {data?.shootDay || 1} of {data?.totalDays || 1}
            </Text>
          </View>
        </View>

        {/* Production & General Call Summary */}
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.prodTitle}>
              {data?.productionTitle || 'Untitled Production'}
            </Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Shoot Date</Text>
              <Text style={styles.metaValue}>{data?.date || '—'}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Location</Text>
              <Text style={styles.metaValue}>{data?.location || '—'}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Manager</Text>
              <Text style={styles.metaValue}>
                {data?.managerName || 'Jesel'}
              </Text>
            </View>
          </View>

          <View style={styles.callTimeCard}>
            <View>
              <Text style={styles.callLabel}>General Call Time</Text>
              <Text style={styles.callTimeBig}>
                {data?.generalCallTime || '06:30 AM'}
              </Text>
            </View>
            <View style={styles.statsStrip}>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{data?.stats?.total ?? 0}</Text>
                <Text style={styles.statLbl}>Total</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{data?.stats?.cast ?? 0}</Text>
                <Text style={styles.statLbl}>Cast</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{data?.stats?.crew ?? 0}</Text>
                <Text style={styles.statLbl}>Crew</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{data?.stats?.scenes ?? 0}</Text>
                <Text style={styles.statLbl}>Scenes</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Today's Schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Today&apos;s Schedule ({schedule.length})
          </Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { width: '18%' }]}>Time</Text>
              <Text style={[styles.th, { width: '42%' }]}>Activity</Text>
              <Text style={[styles.th, { width: '40%' }]}>Notes</Text>
            </View>
            {schedule.length === 0 ? (
              <Text style={styles.emptyText}>No schedule items listed.</Text>
            ) : (
              schedule.map((item, idx) => (
                <View
                  key={item._id || idx}
                  wrap={false}
                  style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
                >
                  <Text style={[styles.tdBold, { width: '18%' }]}>
                    {item.time}
                  </Text>
                  <Text style={[styles.tdBold, { width: '42%' }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.td, { width: '40%', color: '#6b7280' }]}>
                    {item.subtitle || '—'}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Scenes for Today */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Scenes for Today ({scenes.length})
          </Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { width: '12%' }]}>Scene</Text>
              <Text style={[styles.th, { width: '46%' }]}>Description</Text>
              <Text style={[styles.th, { width: '16%' }]}>Time</Text>
              <Text style={[styles.th, { width: '12%' }]}>Pages</Text>
              <Text style={[styles.th, { width: '14%' }]}>Est.</Text>
            </View>
            {scenes.length === 0 ? (
              <Text style={styles.emptyText}>No scenes scheduled.</Text>
            ) : (
              scenes.map((scene, idx) => (
                <View
                  key={scene._id || idx}
                  wrap={false}
                  style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
                >
                  <Text style={[styles.tdBold, { width: '12%' }]}>
                    {scene.sceneNumber}
                  </Text>
                  <Text style={[styles.tdBold, { width: '46%' }]}>
                    {scene.description}
                  </Text>
                  <Text style={[styles.td, { width: '16%' }]}>
                    {scene.time}
                  </Text>
                  <Text style={[styles.td, { width: '12%' }]}>
                    {scene.pages || '1'}
                  </Text>
                  <Text style={[styles.td, { width: '14%' }]}>
                    {scene.estDuration || '1h'}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Cast Call Times */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cast ({cast.length})</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { width: '32%' }]}>Name</Text>
              <Text style={[styles.th, { width: '28%' }]}>Character</Text>
              <Text style={[styles.th, { width: '20%' }]}>Call Time</Text>
              <Text style={[styles.th, { width: '20%' }]}>Status</Text>
            </View>
            {cast.length === 0 ? (
              <Text style={styles.emptyText}>No cast members listed.</Text>
            ) : (
              cast.map((person, idx) => (
                <View
                  key={person._id || idx}
                  wrap={false}
                  style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
                >
                  <Text style={[styles.tdBold, { width: '32%' }]}>
                    {person.name}
                  </Text>
                  <Text style={[styles.td, { width: '28%' }]}>
                    {person.role}
                  </Text>
                  <Text style={[styles.tdBold, { width: '20%' }]}>
                    {person.callTime}
                  </Text>
                  <View style={{ width: '20%' }}>
                    <Text style={getStatusStyle(person.status)}>
                      {person.status}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Crew Call Times */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Crew ({crew.length})</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { width: '26%' }]}>Name</Text>
              <Text style={[styles.th, { width: '26%' }]}>Role</Text>
              <Text style={[styles.th, { width: '18%' }]}>Department</Text>
              <Text style={[styles.th, { width: '15%' }]}>Call Time</Text>
              <Text style={[styles.th, { width: '15%' }]}>Status</Text>
            </View>
            {crew.length === 0 ? (
              <Text style={styles.emptyText}>No crew members listed.</Text>
            ) : (
              crew.map((person, idx) => (
                <View
                  key={person._id || idx}
                  wrap={false}
                  style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
                >
                  <Text style={[styles.tdBold, { width: '26%' }]}>
                    {person.name}
                  </Text>
                  <Text style={[styles.td, { width: '26%' }]}>
                    {person.role}
                  </Text>
                  <Text style={[styles.td, { width: '18%' }]}>
                    {person.department}
                  </Text>
                  <Text style={[styles.tdBold, { width: '15%' }]}>
                    {person.callTime}
                  </Text>
                  <View style={{ width: '15%' }}>
                    <Text style={getStatusStyle(person.status)}>
                      {person.status}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Fixed Page Footer */}
        <View style={styles.footer} fixed>
          <Text>
            SetCall · {data?.productionTitle || 'Production'} (Day{' '}
            {data?.shootDay || 1})
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
  );
}

export default function CallSheetPdf({ data, sheets }) {
  const list = Array.isArray(sheets) && sheets.length > 0 ? sheets : data ? [data] : [];
  const first = list[0];
  const title =
    list.length > 1
      ? `${first?.productionTitle || 'SetCall'} - All Call Sheets`
      : `${first?.productionTitle || 'SetCall'} - Day ${first?.shootDay || 1} Call Sheet`;

  return (
    <Document title={title} author="SetCall">
      {list.map((sheet, idx) => (
        <CallSheetPage key={sheet?._id || idx} data={sheet} />
      ))}
    </Document>
  );
}
