import { useState, useEffect } from 'react'

export interface Region {
  id: string
  name: string
}

export function useRegions() {
  const [provinces, setProvinces] = useState<Region[]>([])
  const [loadingProvinces, setLoadingProvinces] = useState(false)

  const [regencies, setRegencies] = useState<Region[]>([])
  const [loadingRegencies, setLoadingRegencies] = useState(false)

  const [districts, setDistricts] = useState<Region[]>([])
  const [loadingDistricts, setLoadingDistricts] = useState(false)

  const [villages, setVillages] = useState<Region[]>([])
  const [loadingVillages, setLoadingVillages] = useState(false)

  useEffect(() => {
    const fetchProvinces = async () => {
      setLoadingProvinces(true)
      try {
        const res = await fetch('https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json')
        if (res.ok) {
          const data = await res.json()
          setProvinces(data)
        }
      } catch (error) {
        console.error('Error fetching provinces:', error)
      } finally {
        setLoadingProvinces(false)
      }
    }
    fetchProvinces()
  }, [])

  const fetchRegencies = async (provinceId: string) => {
    if (!provinceId) {
      setRegencies([])
      setDistricts([])
      setVillages([])
      return
    }
    setLoadingRegencies(true)
    try {
      const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${provinceId}.json`)
      if (res.ok) {
        const data = await res.json()
        setRegencies(data)
      }
      setDistricts([])
      setVillages([])
    } catch (error) {
      console.error('Error fetching regencies:', error)
    } finally {
      setLoadingRegencies(false)
    }
  }

  const fetchDistricts = async (regencyId: string) => {
    if (!regencyId) {
      setDistricts([])
      setVillages([])
      return
    }
    setLoadingDistricts(true)
    try {
      const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${regencyId}.json`)
      if (res.ok) {
        const data = await res.json()
        setDistricts(data)
      }
      setVillages([])
    } catch (error) {
      console.error('Error fetching districts:', error)
    } finally {
      setLoadingDistricts(false)
    }
  }

  const fetchVillages = async (districtId: string) => {
    if (!districtId) {
      setVillages([])
      return
    }
    setLoadingVillages(true)
    try {
      const res = await fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${districtId}.json`)
      if (res.ok) {
        const data = await res.json()
        setVillages(data)
      }
    } catch (error) {
      console.error('Error fetching villages:', error)
    } finally {
      setLoadingVillages(false)
    }
  }

  return {
    provinces,
    loadingProvinces,
    regencies,
    loadingRegencies,
    districts,
    loadingDistricts,
    villages,
    loadingVillages,
    fetchRegencies,
    fetchDistricts,
    fetchVillages,
  }
}
