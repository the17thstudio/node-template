
CreateCreatorCardRequest {
  path /creator-cards
  method POST

  body {
    
    title string<trim|lengthBetween:3,100>
    description? string<trim|maxLength:500>
    slug? string<trim|lengthBetween:5,50>
    creator_reference string<trim|length:20>

    links[]? {
      title string<trim|lengthBetween:1,100>
      url string<trim|maxLength:200>
    }

    service_rates? {
      currency string(NGN|USD|GBP|GHS)

      rates[] {
        name string<trim|lengthBetween:3,100>
        description string<trim|maxLength:250>
        amount number<min:1>
      }
    }

    status string(draft|published)
    access_type? string(public|private)
    access_code? string<trim|length:6>


  }

  response.ok {
    http.code 201
    status successful
    message "Creator card created successfully"


    data {
      creator_card {
        id string<length:26>
        title string
        description? string
        slug string
        creator_reference string

        links[] {
          title string
          url string
        }

        service_rates? {
          currency string

          rates[] {
            name string
            description string
            amount number
          }
        }

        status string
        access_type string
        access_code? string

        created number
        updated number
      }
    }


  }

  response.error {
    http.code 400
    status error
    message "Validation failed"
    errors {
      code string
    }


  }
}
